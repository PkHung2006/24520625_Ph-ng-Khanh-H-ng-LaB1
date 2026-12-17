import mongoose from 'mongoose';

const appealSchema = new mongoose.Schema(
  {
    appealId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    playerID: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    appellantName: {
      type: String,
      required: true,
      trim: true,
    },
    contactEmail: {
      type: String,
      required: true,
      trim: true,
    },
    appealGround: {
      type: String,
      required: true,
      trim: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
    },
    evidenceUrl: {
      type: String,
      default: '',
      trim: true,
    },
    submittedAt: {
      type: Date,
      default: () => new Date(),
    },
  },
  { timestamps: true }
);

export const Appeal = mongoose.model('Appeal', appealSchema);
