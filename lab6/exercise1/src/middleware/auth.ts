import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import type { NextFunction, Request, Response } from 'express';

export interface TokenVerifier {
  verifyIdToken: (
    token: string
  ) => Promise<{ uid: string; email?: string; name?: string }>;
}

function getDefaultVerifier(): TokenVerifier | null {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (
    !projectId ||
    projectId === 'your_firebase_project_id' ||
    !clientEmail ||
    !privateKey
  ) {
    return null;
  }

  if (getApps().length === 0) {
    initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
    });
  }

  return getAuth();
}

export function createVerifyFirebaseToken(customVerifier?: TokenVerifier) {
  return async function verifyFirebaseToken(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Missing or malformed Firebase Bearer ID token.',
      });
      return;
    }

    const idToken = authHeader.slice('Bearer '.length).trim();
    if (!idToken) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Empty Firebase Bearer ID token.',
      });
      return;
    }

    const verifier = customVerifier ?? getDefaultVerifier();
    if (!verifier) {
      res.status(401).json({
        error: 'Unauthorized',
        message:
          'Firebase Admin SDK is not configured on the server (set FIREBASE_* env vars).',
      });
      return;
    }

    try {
      const decoded = await verifier.verifyIdToken(idToken);
      req.user = {
        uid: decoded.uid,
        email: decoded.email,
        name: decoded.name,
      };
      next();
    } catch {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid or expired Firebase ID token.',
      });
    }
  };
}

export const verifyFirebaseToken = createVerifyFirebaseToken();
