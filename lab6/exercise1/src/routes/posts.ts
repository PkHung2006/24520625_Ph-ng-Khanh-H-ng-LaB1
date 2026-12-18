import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import {
  createVerifyFirebaseToken,
  type TokenVerifier,
} from '../middleware/auth.js';
import { Post } from '../models/Post.js';

export const CreatePostBodySchema = z.object({
  username: z.string().trim().min(1).max(60).optional(),
  caption: z.string().trim().min(1).max(500),
  mediaUrl: z.string().url(),
});

export interface PostsRouterOptions {
  tokenVerifier?: TokenVerifier;
}

export function createPostsRouter(options: PostsRouterOptions = {}): Router {
  const router = Router();
  const verifyFirebaseToken = createVerifyFirebaseToken(options.tokenVerifier);

  // Express 5 Native Async Router (zero manual try/catch boilerplate)
  router.get('/', async (_req: Request, res: Response) => {
    const posts = await Post.find().sort({ createdAt: -1 }).limit(20).lean();
    res.json(posts);
  });

  // Persist lightweight CDN pointer + post metadata after direct R2/S3 upload
  router.post(
    '/',
    verifyFirebaseToken,
    async (req: Request, res: Response) => {
      const payload = CreatePostBodySchema.parse(req.body);
      const authorUid = req.user?.uid;
      const username =
        payload.username ?? req.user?.name ?? req.user?.email ?? 'verified_user';

      const created = await Post.create({
        authorUid,
        username,
        caption: payload.caption,
        mediaUrl: payload.mediaUrl,
      });

      res.status(201).json(created);
    }
  );

  return router;
}

export default createPostsRouter();
