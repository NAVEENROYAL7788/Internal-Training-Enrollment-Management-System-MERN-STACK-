import express from 'express';
import mongoose from 'mongoose';
import { TrainingProgram } from '../models/TrainingProgram.js';
import { Enrollment } from '../models/Enrollment.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Protect all /api/trainings routes
router.use(authenticate);

// GET /api/trainings - accessible to EMPLOYEE and TRAINER
router.get('/', requireRole('EMPLOYEE', 'TRAINER'), async (req, res, next) => {
  try {
    const { status, search, mine } = req.query;
    const filter = {};

    if (status && ['OPEN', 'FULL', 'COMPLETED'].includes(String(status).toUpperCase())) {
      filter.status = String(status).toUpperCase();
    }

    if (mine === 'true' && req.user.role === 'TRAINER') {
      filter.trainer_id = req.user._id;
    }

    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim(), 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    const trainings = await TrainingProgram.find(filter)
      .populate('trainer_id', 'full_name email department')
      .sort({ start_date: 1, created_at: -1 })
      .lean();

    if (req.user.role === 'EMPLOYEE') {
      const myEnrollments = await Enrollment.find({
        employee_id: req.user._id,
        training_id: { $in: trainings.map((t) => t._id) },
      }).lean();

      const enrollmentMap = new Map(
        myEnrollments.map((e) => [e.training_id.toString(), e])
      );

      const enriched = trainings.map((t) => {
        const enrollment = enrollmentMap.get(t._id.toString());
        return {
          ...t,
          my_enrollment: enrollment
            ? { _id: enrollment._id, status: enrollment.status, enrolled_at: enrollment.enrolled_at }
            : null,
        };
      });

      return res.status(200).json({ trainings: enriched });
    }

    return res.status(200).json({ trainings });
  } catch (err) {
    return next(err);
  }
});

// GET /api/trainings/:id
router.get('/:id', requireRole('EMPLOYEE', 'TRAINER'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid training ID' });
    }

    const training = await TrainingProgram.findById(req.params.id)
      .populate('trainer_id', 'full_name email department')
      .lean();

    if (!training) {
      return res.status(404).json({ message: 'Training program not found' });
    }

    return res.status(200).json({ training });
  } catch (err) {
    return next(err);
  }
});

// POST /api/trainings - TRAINER only
router.post('/', requireRole('TRAINER'), async (req, res, next) => {
  try {
    const { title, description, seat_limit, start_date, end_date } = req.body;

    if (!title || !description || seat_limit === undefined || !start_date || !end_date) {
      return res.status(400).json({
        message: 'title, description, seat_limit, start_date, and end_date are required',
      });
    }

    const parsedLimit = Number(seat_limit);
    if (!Number.isInteger(parsedLimit) || parsedLimit <= 0) {
      return res.status(400).json({ message: 'seat_limit must be an integer greater than 0' });
    }

    const start = new Date(start_date);
    const end = new Date(end_date);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return res.status(400).json({ message: 'Invalid start_date or end_date' });
    }
    if (end < start) {
      return res.status(400).json({ message: 'end_date must be on or after start_date' });
    }

    const training = await TrainingProgram.create({
      trainer_id: req.user._id,
      title: String(title).trim(),
      description: String(description).trim(),
      seat_limit: parsedLimit,
      enrolled_count: 0,
      start_date: start,
      end_date: end,
      status: 'OPEN',
    });

    const populated = await training.populate('trainer_id', 'full_name email department');
    return res.status(201).json({ training: populated });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/trainings/:id - TRAINER only (owner)
router.patch('/:id', requireRole('TRAINER'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid training ID' });
    }

    const training = await TrainingProgram.findById(req.params.id);
    if (!training) {
      return res.status(404).json({ message: 'Training program not found' });
    }

    if (training.trainer_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only modify your own training programs' });
    }

    const { title, description, seat_limit, start_date, end_date, status } = req.body;

    if (title !== undefined) training.title = String(title).trim();
    if (description !== undefined) training.description = String(description).trim();

    if (seat_limit !== undefined) {
      const parsedLimit = Number(seat_limit);
      if (!Number.isInteger(parsedLimit) || parsedLimit <= 0) {
        return res.status(400).json({ message: 'seat_limit must be an integer greater than 0' });
      }
      if (parsedLimit < training.enrolled_count) {
        return res.status(400).json({
          message: `seat_limit cannot be less than current enrolled_count (${training.enrolled_count})`,
        });
      }
      training.seat_limit = parsedLimit;
    }

    if (start_date !== undefined) {
      const start = new Date(start_date);
      if (Number.isNaN(start.getTime())) {
        return res.status(400).json({ message: 'Invalid start_date' });
      }
      training.start_date = start;
    }

    if (end_date !== undefined) {
      const end = new Date(end_date);
      if (Number.isNaN(end.getTime())) {
        return res.status(400).json({ message: 'Invalid end_date' });
      }
      training.end_date = end;
    }

    if (training.end_date < training.start_date) {
      return res.status(400).json({ message: 'end_date must be on or after start_date' });
    }

    if (status !== undefined) {
      const upperStatus = String(status).toUpperCase();
      if (!['OPEN', 'FULL', 'COMPLETED'].includes(upperStatus)) {
        return res.status(400).json({ message: 'Invalid status' });
      }
      training.status = upperStatus;
    }

    // Keep OPEN / FULL in sync with seat_limit unless COMPLETED
    if (training.status !== 'COMPLETED') {
      training.status = training.enrolled_count >= training.seat_limit ? 'FULL' : 'OPEN';
    }

    await training.save();
    const populated = await training.populate('trainer_id', 'full_name email department');
    return res.status(200).json({ training: populated });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/trainings/:id - TRAINER only (owner)
router.delete('/:id', requireRole('TRAINER'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid training ID' });
    }

    const training = await TrainingProgram.findById(req.params.id);
    if (!training) {
      return res.status(404).json({ message: 'Training program not found' });
    }

    if (training.trainer_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own training programs' });
    }

    await Enrollment.deleteMany({ training_id: training._id });
    await training.deleteOne();

    return res.status(200).json({ message: 'Training program deleted' });
  } catch (err) {
    return next(err);
  }
});

// GET /api/trainings/:id/enrollments - TRAINER only (owner)
router.get('/:id/enrollments', requireRole('TRAINER'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid training ID' });
    }

    const training = await TrainingProgram.findById(req.params.id);
    if (!training) {
      return res.status(404).json({ message: 'Training program not found' });
    }

    if (training.trainer_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied to another trainer’s roster' });
    }

    const enrollments = await Enrollment.find({ training_id: training._id })
      .populate('employee_id', 'full_name email department')
      .sort({ enrolled_at: -1 })
      .lean();

    return res.status(200).json({ training, enrollments });
  } catch (err) {
    return next(err);
  }
});

export default router;
