import express from 'express';
import mongoose from 'mongoose';
import { Enrollment } from '../models/Enrollment.js';
import { TrainingProgram } from '../models/TrainingProgram.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Protect all /api/enrollments routes
router.use(authenticate);

// POST /api/enrollments - EMPLOYEE only, enforces atomic seat-limit check
router.post('/', requireRole('EMPLOYEE'), async (req, res, next) => {
  try {
    const { training_id } = req.body;
    if (!training_id || !mongoose.isValidObjectId(training_id)) {
      return res.status(400).json({ message: 'Valid training_id is required' });
    }

    // Check duplicate enrollment early for a fast, clean 409 response
    const existingEnrollment = await Enrollment.findOne({
      training_id,
      employee_id: req.user._id,
    });
    if (existingEnrollment) {
      return res.status(409).json({
        message: 'You are already enrolled in this training program',
      });
    }

    // Atomic conditional increment: succeeds ONLY if status === 'OPEN' and enrolled_count < seat_limit
    const updatedTraining = await TrainingProgram.findOneAndUpdate(
      {
        _id: training_id,
        status: 'OPEN',
        $expr: { $lt: ['$enrolled_count', '$seat_limit'] },
      },
      { $inc: { enrolled_count: 1 } },
      { new: true }
    );

    if (!updatedTraining) {
      const training = await TrainingProgram.findById(training_id);
      if (!training) {
        return res.status(404).json({ message: 'Training program not found' });
      }
      if (training.status === 'COMPLETED') {
        return res.status(400).json({
          message: 'Cannot enroll in a completed training program',
        });
      }
      return res.status(409).json({
        message: 'Seat limit reached. This training program is currently full.',
      });
    }

    let enrollment;
    try {
      enrollment = await Enrollment.create({
        training_id,
        employee_id: req.user._id,
        status: 'ENROLLED',
      });
    } catch (err) {
      // Roll back the atomic increment if enrollment creation failed (e.g., concurrent duplicate 11000)
      await TrainingProgram.findByIdAndUpdate(training_id, {
        $inc: { enrolled_count: -1 },
      });
      if (err.code === 11000) {
        return res.status(409).json({
          message: 'You are already enrolled in this training program',
        });
      }
      throw err;
    }

    // Atomically transition status to FULL if seat_limit is now reached
    let finalTraining = updatedTraining;
    if (updatedTraining.enrolled_count >= updatedTraining.seat_limit) {
      const markedFull = await TrainingProgram.findOneAndUpdate(
        {
          _id: training_id,
          status: 'OPEN',
          $expr: { $gte: ['$enrolled_count', '$seat_limit'] },
        },
        { $set: { status: 'FULL' } },
        { new: true }
      );
      if (markedFull) finalTraining = markedFull;
    }

    const populated = await enrollment.populate({
      path: 'training_id',
      populate: { path: 'trainer_id', select: 'full_name email department' },
    });

    return res.status(201).json({
      enrollment: populated,
      training: finalTraining,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/enrollments/my - EMPLOYEE only
router.get('/my', requireRole('EMPLOYEE'), async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ employee_id: req.user._id })
      .populate({
        path: 'training_id',
        populate: { path: 'trainer_id', select: 'full_name email department' },
      })
      .sort({ enrolled_at: -1 })
      .lean();

    return res.status(200).json({ enrollments });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/enrollments/:id - EMPLOYEE only (withdraw)
router.delete('/:id', requireRole('EMPLOYEE'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid enrollment ID' });
    }

    const enrollment = await Enrollment.findById(req.params.id);
    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }

    if (enrollment.employee_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only withdraw your own enrollment' });
    }

    if (enrollment.status === 'COMPLETED') {
      return res.status(400).json({ message: 'Cannot withdraw from a completed training' });
    }

    await enrollment.deleteOne();

    const updatedTraining = await TrainingProgram.findOneAndUpdate(
      { _id: enrollment.training_id, enrolled_count: { $gt: 0 } },
      { $inc: { enrolled_count: -1 } },
      { new: true }
    );

    if (
      updatedTraining &&
      updatedTraining.status === 'FULL' &&
      updatedTraining.enrolled_count < updatedTraining.seat_limit
    ) {
      await TrainingProgram.updateOne(
        {
          _id: updatedTraining._id,
          status: 'FULL',
          $expr: { $lt: ['$enrolled_count', '$seat_limit'] },
        },
        { $set: { status: 'OPEN' } }
      );
    }

    return res.status(200).json({ message: 'Successfully withdrawn from training' });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/enrollments/:id/complete - TRAINER only (mark employee enrollment completed)
router.patch('/:id/complete', requireRole('TRAINER'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid enrollment ID' });
    }

    const enrollment = await Enrollment.findById(req.params.id).populate('training_id');
    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }

    if (
      !enrollment.training_id ||
      enrollment.training_id.trainer_id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Access denied to this enrollment' });
    }

    enrollment.status = 'COMPLETED';
    await enrollment.save();

    return res.status(200).json({ enrollment });
  } catch (err) {
    return next(err);
  }
});

export default router;
