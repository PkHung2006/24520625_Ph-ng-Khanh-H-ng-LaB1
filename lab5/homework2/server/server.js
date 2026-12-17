import 'dotenv/config';
import crypto from 'node:crypto';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { Dossier } from './models/Dossier.js';
import { Appeal } from './models/Appeal.js';
import { buildInitialDossiers } from './seed/initialDossiers.js';
import reelsRouter from './routes/reels.js';

// 1. Environment Variable Security Guard
if (!process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI missing in environment configuration');
}

const PORT = Number(process.env.PORT) || 4000;
const ALLOWED_ORIGINS = (
  process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://localhost:4173'
)
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const app = express();

// 2. Middleware
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || ALLOWED_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
  })
);
app.use(express.json());
app.use(reelsRouter);

// 3. Healthcheck & Server Clock endpoint (for SLA resync)
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    serverTime: new Date().toISOString(),
  });
});

// 4. GET all dossiers (optimized with .lean())
app.get('/api/dossiers', async (_req, res) => {
  try {
    const dossiers = await Dossier.find().sort({ playerID: 1 }).lean();
    res.json({
      serverTime: new Date().toISOString(),
      dossiers,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. GET dossier by playerID with explicit 404 handling
app.get('/api/dossiers/:playerID', async (req, res) => {
  try {
    const playerID = req.params.playerID.toLowerCase().trim();
    const dossier = await Dossier.findOne({ playerID }).lean();

    if (!dossier) {
      return res.status(404).json({
        error: `Dossier not found for playerID "${req.params.playerID}"`,
      });
    }

    return res.json({
      serverTime: new Date().toISOString(),
      dossier,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// 6. GET appeals (optionally filtered by ?playerID=...)
app.get('/api/appeals', async (req, res) => {
  try {
    const filter = req.query.playerID
      ? { playerID: String(req.query.playerID).toLowerCase().trim() }
      : {};
    const appeals = await Appeal.find(filter).sort({ submittedAt: -1 }).lean();
    res.json(appeals);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 7. POST appeal with strict payload validation & crypto.randomUUID()
app.post('/api/appeals', async (req, res) => {
  try {
    const {
      playerID,
      appellantName,
      contactEmail,
      appealGround,
      reason,
      evidenceUrl = '',
    } = req.body ?? {};

    const validationErrors = {};

    if (!playerID || typeof playerID !== 'string' || !playerID.trim()) {
      validationErrors.playerID = 'playerID is required';
    }
    if (!appellantName || typeof appellantName !== 'string' || appellantName.trim().length < 2) {
      validationErrors.appellantName = 'appellantName must be at least 2 characters';
    }
    if (
      !contactEmail ||
      typeof contactEmail !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())
    ) {
      validationErrors.contactEmail = 'A valid contactEmail is required';
    }
    if (!appealGround || typeof appealGround !== 'string' || !appealGround.trim()) {
      validationErrors.appealGround = 'appealGround is required';
    }
    if (!reason || typeof reason !== 'string' || reason.trim().length < 20) {
      validationErrors.reason = 'reason must be at least 20 characters';
    }
    if (evidenceUrl && typeof evidenceUrl === 'string' && evidenceUrl.trim()) {
      try {
        const parsed = new URL(evidenceUrl.trim());
        if (!['http:', 'https:'].includes(parsed.protocol)) {
          validationErrors.evidenceUrl = 'evidenceUrl must use http or https';
        }
      } catch {
        validationErrors.evidenceUrl = 'evidenceUrl must be a valid URL';
      }
    }

    if (Object.keys(validationErrors).length > 0) {
      return res.status(400).json({
        error: 'Validation failed',
        details: validationErrors,
      });
    }

    const normalizedPlayerId = playerID.toLowerCase().trim();
    const dossierExists = await Dossier.exists({ playerID: normalizedPlayerId });
    if (!dossierExists) {
      return res.status(404).json({
        error: `Cannot submit appeal: dossier "${normalizedPlayerId}" does not exist`,
      });
    }

    const newAppeal = await Appeal.create({
      appealId: crypto.randomUUID(),
      playerID: normalizedPlayerId,
      appellantName: appellantName.trim(),
      contactEmail: contactEmail.trim(),
      appealGround: appealGround.trim(),
      reason: reason.trim(),
      evidenceUrl: typeof evidenceUrl === 'string' ? evidenceUrl.trim() : '',
      submittedAt: new Date(),
    });

    return res.status(201).json(newAppeal);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

async function seedDossiersIfEmpty() {
  const count = await Dossier.countDocuments();
  if (count === 0) {
    await Dossier.insertMany(buildInitialDossiers());
    console.log('Seeded initial dossiers: himass, tanvuu');
  }
}

async function startServer() {
  // Modern Mongoose 8 connection syntax (zero deprecated flags)
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  await seedDossiersIfEmpty();

  app.listen(PORT, () => {
    console.log(`Tribunal API server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
