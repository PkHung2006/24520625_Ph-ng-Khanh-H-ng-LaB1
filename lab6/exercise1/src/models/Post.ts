import { Schema, model, type InferSchemaType } from 'mongoose';

// Mongoose 8 Strict Post Schema (Lab 6 Slide 11 & Slide 25)
const PostSchema = new Schema(
  {
    authorUid: { type: String, required: true, index: true },
    username: { type: String, required: true, trim: true },
    caption: { type: String, required: true, trim: true, maxlength: 500 },
    mediaUrl: { type: String, required: true },
  },
  { timestamps: true }
);

// Optimized descending index for .sort({ createdAt: -1 }) feed queries
PostSchema.index({ createdAt: -1 });

export type PostDocument = InferSchemaType<typeof PostSchema>;

export const Post = model<PostDocument>('Post', PostSchema);
