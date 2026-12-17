import 'dotenv/config';
import mongoose from 'mongoose';
import { EvidenceReel } from './models/EvidenceReel.js';
import { AppealSignature } from './models/AppealSignature.js';

const MONGO_URI =
  process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/lab5_hw1_telemetry';

const SAMPLE_EVIDENCE_REELS = [
  {
    title: 'Himass 60fps Handcam POV — Erangel Bridge Spray',
    creator: '@himass_pov',
    playerTag: 'Himass',
    tournamentStage: 'PGS Grand Finals',
    banTimelineDate: '2026-09-23',
    zone: 'SEA-VN',
    caption:
      'Raw 60fps handcam telemetry proving natural Beryl M762 vertical pull-down prior to Sept 23, 2026 KRAFTON ban. #JusticeForHimassTanVuu',
    audioTrack: 'Handcam Mic — PGS Grand Finals Match 4',
    videoUrl:
      'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    fps: 60.0,
    verticalRecoilDeg: 14.2,
    syncOffsetMs: 0,
    endorsements: 412,
  },
  {
    title: 'TanVuu 60fps Handcam POV — Miramar Ridge Clutch',
    creator: '@tanvuu_pov',
    playerTag: 'TanVuu',
    tournamentStage: 'PGS Group Stage',
    banTimelineDate: '2026-09-23',
    zone: 'SEA-VN',
    caption:
      'Frame-locked 59.8fps mouse-pad & monitor sync verification during PGS Group Stage. #JusticeForHimassTanVuu',
    audioTrack: 'Booth Comms — PGS Group Stage Day 2',
    videoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    fps: 59.8,
    verticalRecoilDeg: 13.8,
    syncOffsetMs: 2,
    endorsements: 329,
  },
  {
    title: 'Himass Jitter Check — Taego Compound Hold',
    creator: '@himass_pov',
    playerTag: 'Himass',
    tournamentStage: 'VN Qualifiers',
    banTimelineDate: '2026-09-23',
    zone: 'APAC-SG',
    caption:
      'Marginal 57.2fps capture frame jitter audit showing zero recoil macro signature. #JusticeForHimassTanVuu',
    audioTrack: 'Raw Capture Audio — VN Qualifiers',
    videoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    fps: 57.2,
    verticalRecoilDeg: 15.1,
    syncOffsetMs: 14,
    endorsements: 185,
  },
  {
    title: 'TanVuu Desync Audit — Server Replay vs Handcam',
    creator: '@tanvuu_pov',
    playerTag: 'TanVuu',
    tournamentStage: 'PGS Grand Finals',
    banTimelineDate: '2026-09-23',
    zone: 'KR-SEOUL',
    caption:
      'Low-FPS (48.5fps) replay desync artifact demonstrating false-positive anti-cheat flag on Sept 23, 2026. #JusticeForHimassTanVuu',
    audioTrack: 'Replay Telemetry Audit — KR Server',
    videoUrl:
      'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    fps: 48.5,
    verticalRecoilDeg: 16.4,
    syncOffsetMs: 42,
    endorsements: 274,
  },
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  await AppealSignature.deleteMany({});
  await EvidenceReel.deleteMany({});
  await EvidenceReel.insertMany(SAMPLE_EVIDENCE_REELS);
  console.log(
    `Seeded ${SAMPLE_EVIDENCE_REELS.length} #JusticeForHimassTanVuu evidence reels.`
  );
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
