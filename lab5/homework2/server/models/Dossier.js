import mongoose from 'mongoose';

const dossierSchema = new mongoose.Schema(
  {
    playerID: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    playerName: { type: String, required: true, trim: true },
    team: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    caseCode: { type: String, required: true, unique: true, trim: true },
    allegation: { type: String, required: true, trim: true },
    rulingSummary: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['Under Review', 'Appeal Window Open', 'Resolved'],
      default: 'Appeal Window Open',
    },
    metrics: {
      penaltyDays: { type: Number, required: true, min: 0 },
      baselinePenaltyDays: { type: Number, required: true, min: 1 },
      fineUsd: { type: Number, required: true, min: 0 },
      baselineFineUsd: { type: Number, required: true, min: 1 },
      priorOffenses: { type: Number, required: true, min: 0 },
      evidenceCount: { type: Number, required: true, min: 0 },
    },
    slaDeadline: { type: Date, required: true },
  },
  { timestamps: true }
);

export const Dossier = mongoose.model('Dossier', dossierSchema);
