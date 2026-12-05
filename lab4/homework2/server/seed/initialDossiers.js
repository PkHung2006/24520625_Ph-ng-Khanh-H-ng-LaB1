export function buildInitialDossiers() {
  const now = Date.now();
  const HOUR_MS = 60 * 60 * 1000;

  return [
    {
      playerID: 'himass',
      playerName: 'Himass',
      team: 'Cerberus Esports',
      role: 'Fragger / Captain',
      caseCode: 'FP-2026-HM01',
      allegation: 'Disputed comms timeout violation during regional finals map 4',
      rulingSummary:
        'Issued a 14-day suspension and $4,500 fine despite first-time administrative infraction.',
      status: 'Appeal Window Open',
      metrics: {
        penaltyDays: 14,
        baselinePenaltyDays: 3,
        fineUsd: 4500,
        baselineFineUsd: 1500,
        priorOffenses: 0,
        evidenceCount: 5,
      },
      slaDeadline: new Date(now + 48 * HOUR_MS),
    },
    {
      playerID: 'tanvuu',
      playerName: 'TanVuu',
      team: 'Team Flash',
      role: 'IGL / Support',
      caseCode: 'FP-2026-TV02',
      allegation: 'Hardware peripheral macro check flag during qualifier match',
      rulingSummary:
        'Issued a 30-day competitive ban and $8,000 fine pending telemetry verification.',
      status: 'Appeal Window Open',
      metrics: {
        penaltyDays: 30,
        baselinePenaltyDays: 10,
        fineUsd: 8000,
        baselineFineUsd: 4000,
        priorOffenses: 1,
        evidenceCount: 7,
      },
      slaDeadline: new Date(now + 24 * HOUR_MS),
    },
  ];
}
