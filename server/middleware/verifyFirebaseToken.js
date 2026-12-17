import { getFirebaseAuth } from '../config/firebaseAdmin.js';

// Intercepts REST chat posts & protected routes
export async function verifyFirebaseToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing token' });
  }

  const token = authHeader.split('Bearer ')[1];

  try {
    const firebaseAuth = getFirebaseAuth();
    if (!firebaseAuth) {
      return res.status(500).json({ error: 'Firebase Admin not configured' });
    }

    // Fast cryptographic token verification
    const decoded = await firebaseAuth.verifyIdToken(token);
    req.user = decoded; // Attached to Express 5 pipeline
    next();
  } catch (err) {
    // Block invalid payloads before MongoDB persistence
    return res.status(401).json({ error: 'Unauthorized' });
  }
}
