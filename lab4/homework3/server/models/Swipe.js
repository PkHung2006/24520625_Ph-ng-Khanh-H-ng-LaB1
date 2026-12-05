import mongoose from 'mongoose';

export const ALLOWED_SWIPE_ACTIONS = ['LIKE', 'NOPE', 'SUPERLIKE'];

const swipeSchema = new mongoose.Schema(
  {
    swipeId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    profileId: {
      type: String,
      required: true,
      trim: true,
    },
    profileName: {
      type: String,
      default: '',
      trim: true,
    },
    action: {
      type: String,
      required: true,
      enum: ALLOWED_SWIPE_ACTIONS,
    },
    direction: {
      type: String,
      enum: ['left', 'right', 'up'],
      required: true,
    },
  },
  { timestamps: true }
);

export const Swipe = mongoose.model('Swipe', swipeSchema);
