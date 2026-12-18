import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { errorHandler } from './middleware/errorHandler.js';
import {
  createMediaRouter,
  type MediaRouterOptions,
} from './routes/media.js';
import {
  createPostsRouter,
  type PostsRouterOptions,
} from './routes/posts.js';

export interface AppOptions {
  media?: MediaRouterOptions;
  posts?: PostsRouterOptions;
}

export function createApp(options: AppOptions = {}): Express {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
    })
  );
  app.use(express.json({ limit: '100kb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', runtime: 'express-5' });
  });

  app.use('/api/v2/media', createMediaRouter(options.media));
  app.use('/api/v2/posts', createPostsRouter(options.posts));

  app.use(errorHandler);

  return app;
}
