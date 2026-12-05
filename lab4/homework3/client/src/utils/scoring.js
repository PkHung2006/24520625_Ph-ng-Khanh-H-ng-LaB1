export const SCORE_WEIGHTS = {
  LIKE: 10,
  SUPERLIKE: 25,
  NOPE: -5,
};

/**
 * Pure derived-state asymmetric score calculator (Slide 31).
 * Never store score in separate useState/useEffect.
 */
export function computeAsymmetricScore(history) {
  return history.reduce((acc, item) => {
    const delta = SCORE_WEIGHTS[item.action] ?? -5;
    return acc + delta;
  }, 0);
}

export function computeSwipeSummary(history) {
  const likes = history.filter((item) => item.action === 'LIKE').length;
  const superlikes = history.filter((item) => item.action === 'SUPERLIKE').length;
  const nopes = history.filter((item) => item.action === 'NOPE').length;
  const score = computeAsymmetricScore(history);

  return {
    total: history.length,
    likes,
    superlikes,
    nopes,
    score,
  };
}
