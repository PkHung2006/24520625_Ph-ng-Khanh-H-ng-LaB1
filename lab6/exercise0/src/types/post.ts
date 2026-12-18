import { z } from 'zod';

// Strict Zod v4 Post Schema Contract (Lab 6 Slide 23)
export const PostSchema = z.object({
  _id: z.string(),
  authorUid: z.string(),
  username: z.string(),
  caption: z.string(),
  mediaUrl: z.string().url(),
  createdAt: z.string().datetime(),
});

export type Post = z.infer<typeof PostSchema>;

export const PostComposerSchema = z.object({
  caption: z
    .string()
    .trim()
    .min(1, 'Please enter a caption before posting.')
    .max(500, 'Caption must be 500 characters or fewer.'),
});
