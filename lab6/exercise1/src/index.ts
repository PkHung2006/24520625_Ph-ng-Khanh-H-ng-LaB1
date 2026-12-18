import 'dotenv/config';
import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';

const PORT = Number(process.env.PORT ?? 4000);
const MONGODB_URI = process.env.MONGODB_URI ?? '';

async function start(): Promise<void> {
  if (MONGODB_URI) {
    await connectDatabase(MONGODB_URI);
  }

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`[API] Express 5 media server listening on http://127.0.0.1:${PORT}`);
  });
}

void start();
