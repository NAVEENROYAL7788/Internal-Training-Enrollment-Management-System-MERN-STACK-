import mongoose from 'mongoose';

const enrollmentSchema = new mongoose.Schema(
  {
    training_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TrainingProgram',
      required: true,
    },
    employee_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['ENROLLED', 'COMPLETED'],
      default: 'ENROLLED',
    },
  },
  {
    collection: 'enrollments',
    timestamps: { createdAt: 'enrolled_at', updatedAt: 'updated_at' },
  }
);

// Compound unique index to prevent duplicate enrollments
enrollmentSchema.index({ training_id: 1, employee_id: 1 }, { unique: true });

export const Enrollment = mongoose.model('Enrollment', enrollmentSchema);
