import multer, { type FileFilterCallback } from 'multer';
import type { NextFunction, Request, Response } from 'express';

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB ceiling

export class HttpError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

/**
 * Validates actual binary magic-byte signatures so executable payloads
 * masquerading as image extensions or spoofed MIME headers are rejected.
 */
export function detectImageMagicBytes(
  buffer: Buffer
): (typeof ALLOWED_IMAGE_MIME_TYPES)[number] | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }

  return null;
}

const allowedMimeSet = new Set<string>(ALLOWED_IMAGE_MIME_TYPES);

// Hardened Multer >= 2.3.0 (mitigates GHSA-qvfw-j98x-7q72) for small in-memory avatars
export const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_BYTES,
    files: 1,
  },
  fileFilter: (
    _req: Request,
    file: Express.Multer.File,
    cb: FileFilterCallback
  ) => {
    if (!allowedMimeSet.has(file.mimetype)) {
      cb(
        new HttpError(
          400,
          'Invalid MIME type. Only image/jpeg, image/png, and image/webp are allowed.'
        )
      );
      return;
    }
    cb(null, true);
  },
});

export function validateAvatarMagicBytes(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!req.file) {
    res.status(400).json({
      error: 'Bad Request',
      message: 'No avatar image uploaded.',
    });
    return;
  }

  const detectedMime = detectImageMagicBytes(req.file.buffer);
  if (!detectedMime || detectedMime !== req.file.mimetype) {
    res.status(400).json({
      error: 'Bad Request',
      message:
        'Binary magic-byte verification failed. File signature does not match declared image type.',
    });
    return;
  }

  next();
}
