const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

/**
 * 1. Fetch verified FPS, recoil angle & desync telemetry for a reel.
 * Used by WebMCP tool: queryEvidenceTelemetry (readOnlyHint: true)
 */
export async function fetchTelemetry(reelId) {
  const res = await fetch(
    `${API_BASE}/api/v2/reels/${encodeURIComponent(String(reelId).trim())}/telemetry`
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Telemetry not found for reel: ${reelId}`);
  }
  return res.json();
}

/**
 * 2. Compare official server ban log timestamps against 60fps handcam POV proof.
 * Used by WebMCP tool: compareBanTimeline (readOnlyHint: true)
 */
export async function queryBanLog(reelId) {
  const data = await fetchTelemetry(reelId);
  const banTime = new Date(data.banLogTimestamp).getTime();
  const handcamTime = new Date(data.handcamTimestamp).getTime();

  return {
    reelId: data.reelId,
    playerID: data.playerID,
    banLogTimestamp: data.banLogTimestamp,
    handcamTimestamp: data.handcamTimestamp,
    deltaMs: Math.abs(banTime - handcamTime),
    fps: data.fps,
    status: data.fps >= 59.4 ? 'NOMINAL' : data.fps >= 55 ? 'MARGINAL' : 'DESYNC',
  };
}

/**
 * 3. Stage & submit a community appeal payload after user consent.
 * Used by WebMCP tool: draftCommunityAppeal (readOnlyHint: false)
 */
export async function stageAppealPayload(reelId, verifiedData) {
  const res = await fetch(
    `${API_BASE}/api/v2/reels/${encodeURIComponent(String(reelId).trim())}/appeals`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(verifiedData),
    }
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to stage community appeal');
  }
  return res.json();
}
