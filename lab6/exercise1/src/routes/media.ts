import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_BYTES,
  avatarUpload,
  validateAvatarMagicBytes,
} from '../middleware/avatarUpload.js';
import {
  createVerifyFirebaseToken,
  type TokenVerifier,
} from '../middleware/auth.js';

export const SignRequestSchema = z.object({
  mimeType: z.enum(ALLOWED_IMAGE_MIME_TYPES),
  size: z.number().int().positive().max(MAX_IMAGE_BYTES),
});

export const PRESIGNED_URL_TTL_SECONDS = 120; // Strictly <= 300s (Slide 11 & 25)

function createS3Client(): S3Client {
  return new S3Client({
    region: process.env.R2_REGION ?? 'auto',
    endpoint: process.env.R2_ENDPOINT || undefined,
    credentials:
      process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY
        ? {
            accessKeyId: process.env.R2_ACCESS_KEY_ID,
            secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
          }
        : undefined,
  });
}

export interface MediaRouterOptions {
  tokenVerifier?: TokenVerifier;
  signUrl?: (
    client: S3Client,
    command: PutObjectCommand,
    options: { expiresIn: number }
  ) => Promise<string>;
}

export function createMediaRouter(options: MediaRouterOptions = {}): Router {
  const router = Router();
  const verifyFirebaseToken = createVerifyFirebaseToken(options.tokenVerifier);
  const s3 = createS3Client();
  const signer = options.signUrl ?? getSignedUrl;

  // POST /api/v2/media/sign — Short-lived Presigned PUT URL for R2/S3 Direct Upload
  router.post(
    '/sign',
    verifyFirebaseToken,
    async (req: Request, res: Response) => {
      const { mimeType } = SignRequestSchema.parse(req.body);
      const ext = mimeType.split('/')[1];
      const uid = req.user?.uid ?? 'anonymous';
      const key = `evidence/${uid}/${Date.now()}.${ext}`;
      const bucket = process.env.R2_BUCKET ?? 'lab6-evidence-media';
      const cdnBase = (
        process.env.CDN_BASE_URL ?? 'https://cdn.example.com'
      ).replace(/\/$/, '');

      const command = new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        ContentType: mimeType,
      });

      const uploadUrl = await signer(s3, command, {
        expiresIn: PRESIGNED_URL_TTL_SECONDS,
      });
      const publicUrl = `${cdnBase}/${key}`;

      res.json({
        uploadUrl,
        publicUrl,
        key,
        expiresIn: PRESIGNED_URL_TTL_SECONDS,
      });
    }
  );

  // POST /api/v2/media/avatar — Hardened Multer v2.5 + Magic-Byte Sniffing for small avatars
  router.post(
    '/avatar',
    verifyFirebaseToken,
    avatarUpload.single('avatar'),
    validateAvatarMagicBytes,
    (req: Request, res: Response) => {
      res.status(200).json({
        verified: true,
        authorUid: req.user?.uid,
        mimeType: req.file?.mimetype,
        size: req.file?.size,
      });
    }
  );

  return router;
}

export default createMediaRouter();
