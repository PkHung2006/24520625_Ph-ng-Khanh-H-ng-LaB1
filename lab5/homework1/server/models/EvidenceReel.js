import mongoose from 'mongoose';

const evidenceReelSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    creator: {
      type: String,
      required: true,
      trim: true,
    },
    playerTag: {
      type: String,
      enum: ['Himass', 'TanVuu'],
      required: true,
    },
    tournamentStage: {
      type: String,
      required: true,
      trim: true,
    },
    banTimelineDate: {
      type: String,
      default: '2026-09-23',
      trim: true,
    },
    zone: {
      type: String,
      default: 'SEA-VN',
      trim: true,
    },
    caption: {
      type: String,
      required: true,
      trim: true,
    },
    audioTrack: {
      type: String,
      default: 'Handcam Mic — Raw Tournament Audio',
      trim: true,
    },
    videoUrl: {
      type: String,
      required: true,
      trim: true,
    },
    // Frame Recoil Telemetry HUD metrics
    fps: {
      type: Number,
      required: true,
      default: 60,
      min: 0,
    },
    verticalRecoilDeg: {
      type: Number,
      required: true,
      min: 0,
    },
    syncOffsetMs: {
      type: Number,
      default: 0,
    },
    // Atomic petition counter
    endorsements: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

evidenceReelSchema.index({ createdAt: -1, endorsements: -1 });

export const EvidenceReel = mongoose.model('EvidenceReel', evidenceReelSchema);
