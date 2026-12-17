import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import messagesRouter from './routes/messages.js';
import { initFirebaseAdmin } from './config/firebaseAdmin.js';
import { startMessageChangeStream } from './changeStream.js';

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.use(
  cors({
    origin: CLIENT_ORIGIN.split(',').map((origin) => origin.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: '16kb' }));

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    dbState: mongoose.connection.readyState,
  });
});

app.use('/api/messages', messagesRouter);

// Express 5 centralized error handler
app.use((err, _req, res, _next) => {
  console.error('[Server Error]', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
  });
});

async function bootstrap() {
  initFirebaseAdmin();

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('[MongoDB] Missing MONGODB_URI in server/.env');
    process.exit(1);
  }

  await mongoose.connect(mongoUri);
  console.log('[MongoDB] Connected');

  startMessageChangeStream();

  app.listen(PORT, () => {
    console.log(`[Server] Running on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('[Bootstrap Failed]', err);
  process.exit(1);
});
