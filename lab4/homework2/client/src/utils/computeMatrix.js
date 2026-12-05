export function computeMatrix(dossier) {
  if (!dossier?.metrics) return null;

  const {
    penaltyDays,
    baselinePenaltyDays,
    fineUsd,
    baselineFineUsd,
    priorOffenses,
    evidenceCount,
  } = dossier.metrics;

  const suspensionRatio = Number((penaltyDays / baselinePenaltyDays).toFixed(2));
  const fineRatio = Number((fineUsd / baselineFineUsd).toFixed(2));
  const firstOffenseFactor = priorOffenses === 0 ? 1.25 : 1.0;
  const compositeIndex = Number(
    (((suspensionRatio * 0.6 + fineRatio * 0.4) * firstOffenseFactor)).toFixed(2)
  );

  let severity = 'Proportional';
  if (compositeIndex >= 3.0) {
    severity = 'Severe Disproportionality';
  } else if (compositeIndex >= 1.8) {
    severity = 'Elevated Disproportionality';
  }

  const rows = [
    {
      dimension: 'Suspension Duration',
      issued: `${penaltyDays} days`,
      baseline: `${baselinePenaltyDays} days`,
      ratio: `${suspensionRatio}x`,
    },
    {
      dimension: 'Financial Fine',
      issued: `$${fineUsd.toLocaleString()}`,
      baseline: `$${baselineFineUsd.toLocaleString()}`,
      ratio: `${fineRatio}x`,
    },
    {
      dimension: 'Prior Offenses',
      issued: `${priorOffenses}`,
      baseline: '0 (Clean Record)',
      ratio: `${firstOffenseFactor}x weight`,
    },
    {
      dimension: 'Submitted Evidence Items',
      issued: `${evidenceCount} files`,
      baseline: 'Min. 3 files',
      ratio: evidenceCount >= 3 ? 'Sufficient' : 'Incomplete',
    },
  ];

  return {
    suspensionRatio,
    fineRatio,
    compositeIndex,
    severity,
    rows,
  };
}
