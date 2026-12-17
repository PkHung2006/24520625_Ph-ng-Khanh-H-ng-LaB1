import { Message } from './models/Message.js';
import { getPusher } from './config/pusher.js';

let activeStream = null;
let reconnectTimer = null;

export function startMessageChangeStream() {
  if (activeStream) {
    return activeStream;
  }

  const pusher = getPusher();

  try {
    const messageStream = Message.watch([
      { $match: { operationType: 'insert' } },
    ]);

    activeStream = messageStream;

    messageStream.on('change', async (change) => {
      const doc = change.fullDocument;
      if (!doc || !pusher) return;

      try {
        await pusher.trigger(`room-${doc.roomId}`, 'chat-message', {
          _id: doc._id.toString(),
          roomId: doc.roomId,
          senderUid: doc.senderUid,
          senderName: doc.senderName,
          role: doc.role,
          text: doc.text,
          createdAt: doc.createdAt,
        });
      } catch (triggerErr) {
        console.error('[Pusher] Failed to broadcast message:', triggerErr.message);
      }
    });

    messageStream.on('error', (err) => {
      cleanupStream();
      if (err.code === 40573 || /replica sets/i.test(err.message)) {
        console.warn(
          '[ChangeStream] MongoDB is running in standalone mode (no Replica Set). Real-time Change Streams are disabled until you connect a Replica Set / Atlas URI.'
        );
        return;
      }
      console.error('[ChangeStream] Stream error, scheduling reconnect:', err.message);
      scheduleReconnect();
    });

    messageStream.on('close', () => {
      activeStream = null;
    });

    console.log('[ChangeStream] Watching Message collection inserts');
    return messageStream;
  } catch (err) {
    console.error('[ChangeStream] Unable to start watch (ensure MongoDB Replica Set):', err.message);
    scheduleReconnect();
    return null;
  }
}

function cleanupStream() {
  if (activeStream) {
    activeStream.removeAllListeners();
    activeStream.close().catch(() => {});
    activeStream = null;
  }
}

function scheduleReconnect() {
  if (reconnectTimer) return;
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    startMessageChangeStream();
  }, 5000);
}
