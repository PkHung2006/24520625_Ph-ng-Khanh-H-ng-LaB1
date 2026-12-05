import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    profileId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    age: {
      type: Number,
      required: true,
      min: 18,
    },
    archetype: {
      type: String,
      required: true,
      trim: true,
    },
    tagline: {
      type: String,
      required: true,
      trim: true,
    },
    bio: {
      type: String,
      required: true,
      trim: true,
    },
    greenFlags: {
      type: [String],
      default: [],
    },
    redFlags: {
      type: [String],
      default: [],
    },
    avatarGradient: {
      type: String,
      default: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
    },
    initials: {
      type: String,
      required: true,
      trim: true,
    },
    order: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

export const Profile = mongoose.model('Profile', profileSchema);
