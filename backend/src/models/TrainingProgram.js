import mongoose from 'mongoose';

const trainingProgramSchema = new mongoose.Schema(
  {
    trainer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Training title is required'],
      trim: true,
      minlength: 3,
      maxlength: 140,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 2000,
    },
    seat_limit: {
      type: Number,
      required: [true, 'Seat limit is required'],
      validate: {
        validator: (v) => Number.isInteger(v) && v > 0,
        message: 'seat_limit must be an integer greater than 0',
      },
    },
    enrolled_count: {
      type: Number,
      default: 0,
      validate: {
        validator: (v) => Number.isInteger(v) && v >= 0,
        message: 'enrolled_count must be a non-negative integer',
      },
    },
    start_date: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    end_date: {
      type: Date,
      required: [true, 'End date is required'],
    },
    status: {
      type: String,
      enum: ['OPEN', 'FULL', 'COMPLETED'],
      default: 'OPEN',
      index: true,
    },
  },
  {
    collection: 'training_programs',
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

export const TrainingProgram = mongoose.model('TrainingProgram', trainingProgramSchema);
