import crypto from 'node:crypto';
import express from 'express';
import { Dossier } from '../models/Dossier.js';
import { Appeal } from '../models/Appeal.js';

const router = express.Router();

// Grounded telemetry metadata for Himass & TanVuu handcam POV evidence
const TELEMETRY_REELS = [
  {
    _id: 'reel-himass-01',
    playerID: 'himass',
    title: 'Himass PGS Handcam POV — Erangel Final Circle',
    fps: 60.0,
    verticalRecoilDeg: 14.2,
    syncOffsetMs: 0,
    banLogTimestamp: '2026-09-23T14:00:00.000Z',
    handcamTimestamp: '2026-09-23T14:00:00.000Z',
  },
  {
    _id: 'reel-tanvuu-01',
    playerID: 'tanvuu',
    title: 'TanVuu PGS Handcam POV — Miramar Spray Control',
    fps: 59.8,
    verticalRecoilDeg: 13.8,
    syncOffsetMs: 2,
    banLogTimestamp: '2026-09-23T14:05:00.000Z',
    handcamTimestamp: '2026-09-23T14:05:00.002Z',
  },
];

// GET /api/v2/reels — Paginated reels collection with verified telemetry
router.get('/api/v2/reels', (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.max(1, Math.min(20, Number(req.query.pageSize) || 6));
  const start = (page - 1) * pageSize;

  res.status(200).json({
    page,
    pageSize,
    total: TELEMETRY_REELS.length,
    reels: TELEMETRY_REELS.slice(start, start + pageSize),
  });
});

// GET /api/v2/reels/:id/telemetry — Sub-second recoil tracking data
router.get('/api/v2/reels/:id/telemetry', (req, res) => {
  const reelId = String(req.params.id).trim();
  const reel = TELEMETRY_REELS.find(
    (item) => item._id === reelId || item.playerID === reelId.toLowerCase()
  );

  if (!reel) {
    return res.status(404).json({ error: `Telemetry reel "${reelId}" not found` });
  }

  return res.status(200).json({
    reelId: reel._id,
    playerID: reel.playerID,
    title: reel.title,
    fps: reel.fps,
    verticalRecoilDeg: reel.verticalRecoilDeg,
    syncOffsetMs: reel.syncOffsetMs,
    banLogTimestamp: reel.banLogTimestamp,
    handcamTimestamp: reel.handcamTimestamp,
  });
});

// POST /api/v2/reels/:id/appeals — Stage/submit a verified community appeal
router.post('/api/v2/reels/:id/appeals', async (req, res) => {
  const reelId = String(req.params.id).trim();
  const reel = TELEMETRY_REELS.find(
    (item) => item._id === reelId || item.playerID === reelId.toLowerCase()
  );

  if (!reel) {
    return res.status(404).json({ error: `Telemetry reel "${reelId}" not found` });
  }

  const {
    appellantName,
    contactEmail,
    appealGround = 'Handcam Telemetry Verification',
    reason,
    evidenceUrl = '',
  } = req.body ?? {};

  if (!appellantName || !contactEmail || !reason || String(reason).trim().length < 20) {
    return res.status(400).json({
      error: 'Validation failed: appellantName, contactEmail, and reason (>= 20 chars) are required',
    });
  }

  const dossierExists = await Dossier.exists({ playerID: reel.playerID });
  if (!dossierExists) {
    return res.status(404).json({
      error: `Dossier "${reel.playerID}" does not exist`,
    });
  }

  const appeal = await Appeal.create({
    appealId: crypto.randomUUID(),
    playerID: reel.playerID,
    appellantName: String(appellantName).trim(),
    contactEmail: String(contactEmail).trim(),
    appealGround: String(appealGround).trim(),
    reason: String(reason).trim(),
    evidenceUrl: typeof evidenceUrl === 'string' ? evidenceUrl.trim() : '',
    submittedAt: new Date(),
  });

  return res.status(201).json({
    reelId: reel._id,
    appeal,
  });
});

export default router;
