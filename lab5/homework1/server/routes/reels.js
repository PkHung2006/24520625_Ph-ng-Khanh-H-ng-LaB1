import crypto from 'node:crypto';
import { Router } from 'express';
import { EvidenceReel } from '../models/EvidenceReel.js';
import { AppealSignature } from '../models/AppealSignature.js';

const router = Router();

function computeVoterHash(req) {
  const voterId =
    req.headers['x-voter-id'] ||
    req.user?.uid ||
    req.body?.voterId ||
    'anonymous';
  const ip = req.ip || req.socket?.remoteAddress || '0.0.0.0';
  return crypto.createHash('sha256').update(`${ip}:${voterId}`).digest('hex');
}

// GET all evidence reels (Mongoose 8 async/await)
router.get('/api/v2/reels', async (req, res) => {
  const query = {};
  if (req.query.player) query.playerTag = req.query.player;
  if (req.query.stage) query.tournamentStage = req.query.stage;

  const reels = await EvidenceReel.find(query).sort({
    createdAt: -1,
    endorsements: -1,
  });
  res.json(reels);
});

// POST create a new evidence reel
router.post('/api/v2/reels', async (req, res) => {
  const created = await EvidenceReel.create(req.body);
  res.status(201).json(created);
});

// Idempotent Atomic Endorse Handler:
// 1. Verify reel exists
// 2. Insert AppealSignature { reelId, voterHash } -> E11000 returns HTTP 409 Conflict
// 3. Execute atomic $inc on EvidenceReel
async function handleIdempotentEndorse(req, res) {
  const reelId = req.params.id;

  const exists = await EvidenceReel.exists({ _id: reelId });
  if (!exists) {
    return res.status(404).json({ error: 'Reel not found' });
  }

  const voterHash = computeVoterHash(req);

  try {
    await AppealSignature.create({ reelId, voterHash });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        error: 'Conflict: You have already endorsed this evidence reel.',
        code: 'E11000_DUPLICATE_SIGNATURE',
      });
    }
    throw err;
  }

  const updated = await EvidenceReel.findByIdAndUpdate(
    reelId,
    { $inc: { endorsements: 1 } },
    { new: true, runValidators: true }
  );

  res.status(200).json(updated);
}

router.patch('/api/v2/reels/:id/endorse', handleIdempotentEndorse);
router.post('/api/v2/reels/:id/signatures', handleIdempotentEndorse);

export default router;
