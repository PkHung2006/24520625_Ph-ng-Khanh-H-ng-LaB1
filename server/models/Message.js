import mongoose from 'mongoose';

export const ALLOWED_ROOMS = ['appeal-hub', 'hen-ho-khong-yeu'];

const messageSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: true,
      enum: ALLOWED_ROOMS,
      index: true,
    },
    senderUid: {
      type: String,
      required: true,
      trim: true,
    },
    senderName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    role: {
      type: String,
      enum: ['member', 'analyst', 'moderator'],
      default: 'member',
    },
    text: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 2000,
    },
  },
  { timestamps: true }
);

messageSchema.index({ roomId: 1, createdAt: 1 });

export const Message = mongoose.model('Message', messageSchema);
