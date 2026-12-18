import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';

let server: Server;
let baseUrl: string;

const mockTokenVerifier = {
  verifyIdToken: async (token: string) => {
    if (token !== 'valid-firebase-token') {
      throw new Error('Invalid token');
    }
    return {
      uid: 'uid-test-123',
      email: 'student@uit.edu.vn',
      name: 'S3T Engineer',
    };
  },
};

const mockSignUrl = async () =>
  'https://r2.example.com/lab6-evidence-media/signed?X-Amz-Expires=120';

beforeAll(async () => {
  const app = createApp({
    media: {
      tokenVerifier: mockTokenVerifier,
      signUrl: mockSignUrl,
    },
    posts: {
      tokenVerifier: mockTokenVerifier,
    },
  });

  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => resolve());
  });
  const addr = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

describe('Exercise 1 — Signed Media Upload & Security Guardrails', () => {
  it('returns 401 Unauthorized when Firebase Bearer token is missing', async () => {
    const res = await fetch(`${baseUrl}/api/v2/media/sign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mimeType: 'image/png', size: 1024 }),
    });

    expect(res.status).toBe(401);
  });

  it('returns 400 Bad Request when file size exceeds 5MB', async () => {
    const res = await fetch(`${baseUrl}/api/v2/media/sign`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-firebase-token',
      },
      body: JSON.stringify({
        mimeType: 'image/png',
        size: 6 * 1024 * 1024,
      }),
    });

    expect(res.status).toBe(400);
  });

  it('returns 400 Bad Request when MIME type is disallowed', async () => {
    const res = await fetch(`${baseUrl}/api/v2/media/sign`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-firebase-token',
      },
      body: JSON.stringify({
        mimeType: 'application/x-msdownload',
        size: 1024,
      }),
    });

    expect(res.status).toBe(400);
  });

  it('returns a short-lived presigned URL (<= 300s) for valid authenticated request', async () => {
    const res = await fetch(`${baseUrl}/api/v2/media/sign`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-firebase-token',
      },
      body: JSON.stringify({
        mimeType: 'image/webp',
        size: 256_000,
      }),
    });

    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      uploadUrl: string;
      publicUrl: string;
      expiresIn: number;
    };
    expect(body.uploadUrl).toContain('https://');
    expect(body.publicUrl).toContain('evidence/uid-test-123/');
    expect(body.expiresIn).toBeLessThanOrEqual(300);
  });

  it('rejects spoofed executable bytes masquerading as image/png via magic-byte check', async () => {
    const formData = new FormData();
    const fakePng = new Blob([new Uint8Array([0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00, 0x04, 0x00, 0x00, 0x00])], {
      type: 'image/png',
    });
    formData.append('avatar', fakePng, 'evil.png');

    const res = await fetch(`${baseUrl}/api/v2/media/avatar`, {
      method: 'POST',
      headers: { Authorization: 'Bearer valid-firebase-token' },
      body: formData,
    });

    expect(res.status).toBe(400);
  });

  it('accepts a genuine PNG buffer passing magic-byte verification', async () => {
    const formData = new FormData();
    const validPngHeader = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    ]);
    const validPng = new Blob([validPngHeader], { type: 'image/png' });
    formData.append('avatar', validPng, 'avatar.png');

    const res = await fetch(`${baseUrl}/api/v2/media/avatar`, {
      method: 'POST',
      headers: { Authorization: 'Bearer valid-firebase-token' },
      body: formData,
    });

    expect(res.status).toBe(200);
    const body = (await res.json()) as { verified: boolean; mimeType: string };
    expect(body.verified).toBe(true);
    expect(body.mimeType).toBe('image/png');
  });
});
