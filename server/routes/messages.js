import { Router } from 'express';
import { ALLOWED_ROOMS, Message } from '../models/Message.js';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';

const router = Router();

// GET /api/messages/:roomId — Fetch room message history
router.get('/:roomId', async (req, res) => {
  const { roomId } = req.params;
  if (!ALLOWED_ROOMS.includes(roomId)) {
    return res.status(400).json({ error: 'Invalid roomId' });
  }

  const messages = await Message.find({ roomId })
    .sort({ createdAt: 1 })
    .limit(100)
    .lean();

  res.status(200).json(messages);
});

// POST /api/messages — Protected by Firebase Admin Bearer Token Guard (HTTP 401 on invalid)
router.post('/', verifyFirebaseToken, async (req, res) => {
  const { roomId, text, role } = req.body;

  if (!ALLOWED_ROOMS.includes(roomId)) {
    return res.status(400).json({ error: 'Invalid roomId' });
  }

  if (typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({ error: 'Message text is required' });
  }

  const created = await Message.create({
    roomId,
    senderUid: req.user.uid,
    senderName: req.user.name || req.user.email || 'Anonymous',
    role: ['member', 'analyst', 'moderator'].includes(role) ? role : 'member',
    text: text.trim(),
  });

  res.status(201).json(created);
});

export default router;
