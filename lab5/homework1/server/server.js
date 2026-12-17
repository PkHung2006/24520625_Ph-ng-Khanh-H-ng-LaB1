import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import reelsRouter from './routes/reels.js';

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI =
  process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/lab5_hw1_telemetry';

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', version: 'v2' });
});

app.use(reelsRouter);

// Global error handler (Express 5 compatible)
app.use((err, _req, res, _next) => {
  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid reel ID format' });
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

async function startServer() {
  try {
    // Clean Mongoose 8 connection — no obsolete useNewUrlParser / useUnifiedTopology flags
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Reels API v2 running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
