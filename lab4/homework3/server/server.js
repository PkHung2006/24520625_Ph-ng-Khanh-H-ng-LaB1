import 'dotenv/config';
import crypto from 'node:crypto';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { Profile } from './models/Profile.js';
import { Swipe, ALLOWED_SWIPE_ACTIONS } from './models/Swipe.js';
import { buildInitialProfiles } from './seed/seedProfiles.js';

// 1. Environment Variable Security Guard (Slide 32)
if (!process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI missing in environment configuration');
}

const PORT = Number(process.env.PORT) || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const ACTION_TO_DIRECTION = {
  LIKE: 'right',
  NOPE: 'left',
  SUPERLIKE: 'up',
};

const app = express();

// 2. Middleware (Slide 27)
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

// 3. Healthcheck endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'hen-ho-nhung-khong-yeu-api',
    timestamp: new Date().toISOString(),
  });
});

// 4. Async/Await GET /api/profiles (Optimized read via .lean() — Slide 32)
app.get('/api/profiles', async (_req, res) => {
  try {
    const profiles = await Profile.find().sort({ order: 1 }).lean();
    return res.json(profiles);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// 5. Async/Await GET /api/swipes (Chronological LIFO stack persistence)
app.get('/api/swipes', async (_req, res) => {
  try {
    const swipes = await Swipe.find().sort({ createdAt: 1 }).lean();
    return res.json(swipes);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// 6. Async/Await POST /api/swipe with payload validation & crypto.randomUUID() (Slide 27 & 32)
app.post('/api/swipe', async (req, res) => {
  try {
    const { profileId, profileName, action } = req.body ?? {};

    if (!profileId || typeof profileId !== 'string' || !profileId.trim()) {
      return res.status(400).json({ error: 'Missing or invalid required field: profileId' });
    }

    if (!action || !ALLOWED_SWIPE_ACTIONS.includes(action)) {
      return res.status(400).json({
        error: `Invalid action. Must be one of: ${ALLOWED_SWIPE_ACTIONS.join(', ')}`,
      });
    }

    const record = await Swipe.create({
      swipeId: crypto.randomUUID(),
      profileId: profileId.trim(),
      profileName: typeof profileName === 'string' ? profileName.trim() : '',
      action,
      direction: ACTION_TO_DIRECTION[action],
    });

    return res.status(201).json(record);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

// 7. Async/Await DELETE /api/swipe/:swipeId (Syncs LIFO Undo Stack with MongoDB)
app.delete('/api/swipe/:swipeId', async (req, res) => {
  try {
    const { swipeId } = req.params;
    const deleted = await Swipe.findOneAndDelete({ swipeId }).lean();

    if (!deleted) {
      return res.status(404).json({ error: `Swipe record "${swipeId}" not found` });
    }

    return res.json({ deleted: true, swipeId: deleted.swipeId });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// 8. Async/Await DELETE /api/swipes (Reset deck history)
app.delete('/api/swipes', async (_req, res) => {
  try {
    await Swipe.deleteMany({});
    return res.json({ cleared: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

async function seedIfEmpty() {
  const count = await Profile.countDocuments();
  if (count === 0) {
    const initialProfiles = buildInitialProfiles();
    await Profile.insertMany(initialProfiles);
    console.log(`Seeded ${initialProfiles.length} profiles for "Hen Ho Nhung Khong Yeu".`);
  }
}

async function startServer() {
  // Modern Mongoose 8+ Connection Syntax (Zero Deprecated Flags — Slide 32)
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  await seedIfEmpty();

  app.listen(PORT, () => {
    console.log(`Swipe Deck API running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
