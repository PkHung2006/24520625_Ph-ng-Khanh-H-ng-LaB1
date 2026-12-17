import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';
import { Message, ALLOWED_ROOMS } from '../models/Message.js';
import messagesRouter from '../routes/messages.js';

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test('verifyFirebaseToken returns 401 when Authorization header is missing', async () => {
  const req = { headers: {} };
  const res = createMockRes();
  let nextCalled = false;

  await verifyFirebaseToken(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.body, { error: 'Missing token' });
});

test('verifyFirebaseToken returns 401 when Authorization header is not Bearer', async () => {
  const req = { headers: { authorization: 'Basic abc123' } };
  const res = createMockRes();
  let nextCalled = false;

  await verifyFirebaseToken(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.body, { error: 'Missing token' });
});

test('Message Mongoose 8 schema accepts both required rooms (appeal-hub & hen-ho-khong-yeu)', async () => {
  assert.deepEqual(ALLOWED_ROOMS, ['appeal-hub', 'hen-ho-khong-yeu']);

  for (const roomId of ALLOWED_ROOMS) {
    const doc = new Message({
      roomId,
      senderUid: 'uid-123',
      senderName: 'Test User',
      text: 'Verified telemetry evidence',
    });
    await assert.doesNotReject(() => doc.validate());
    assert.equal(doc.role, 'member');
  }
});

test('Message Mongoose 8 schema rejects invalid roomId and empty text', async () => {
  const invalidRoomDoc = new Message({
    roomId: 'unauthorized-room',
    senderUid: 'uid-123',
    senderName: 'Test User',
    text: 'Hello',
  });
  await assert.rejects(() => invalidRoomDoc.validate());

  const emptyTextDoc = new Message({
    roomId: 'appeal-hub',
    senderUid: 'uid-123',
    senderName: 'Test User',
    text: '   ',
  });
  await assert.rejects(() => emptyTextDoc.validate());
});

test('Express 5 /api/messages enforces 401 on unauthenticated POST and 400 on invalid roomId GET', async () => {
  const app = express();
  app.use(express.json());
  app.use('/api/messages', messagesRouter);

  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });

  try {
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}`;

    // Unauthenticated POST -> 401
    const postRes = await fetch(`${baseUrl}/api/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomId: 'appeal-hub', text: 'Unauthorized attempt' }),
    });
    assert.equal(postRes.status, 401);
    const postBody = await postRes.json();
    assert.deepEqual(postBody, { error: 'Missing token' });

    // Invalid roomId GET -> 400
    const getRes = await fetch(`${baseUrl}/api/messages/unknown-room`);
    assert.equal(getRes.status, 400);
    const getBody = await getRes.json();
    assert.deepEqual(getBody, { error: 'Invalid roomId' });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
