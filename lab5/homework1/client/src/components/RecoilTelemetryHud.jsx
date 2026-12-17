import { useMemo } from 'react';

const ZONE_BASELINE_DEG = {
  'SEA-VN': 14.0,
  'APAC-SG': 14.5,
  'KR-SEOUL': 15.0,
};

function calcZoneDelta(verticalRecoilDeg, zone) {
  const baseline = ZONE_BASELINE_DEG[zone] ?? 14.0;
  return Number((verticalRecoilDeg - baseline).toFixed(2));
}

export default function RecoilTelemetryHud({ telemetry, zone = 'SEA-VN' }) {
  const { fps = 60, verticalRecoilDeg = 0, syncOffsetMs = 0 } = telemetry ?? {};

  const regionalVariance = useMemo(
    () => calcZoneDelta(verticalRecoilDeg, zone),
    [verticalRecoilDeg, zone]
  );

  const badgeState =
    fps >= 59.4 ? 'NOMINAL' : fps >= 55 ? 'MARGINAL' : 'DESYNC';

  const badgeClass =
    badgeState === 'NOMINAL'
      ? 'hud-badge--nominal'
      : badgeState === 'MARGINAL'
        ? 'hud-badge--marginal'
        : 'hud-badge--desync';

  return (
    <aside
      className="hud-overlay-canvas"
      aria-label="Frame Recoil Telemetry HUD"
    >
      <div className="hud-header">
        <span className={`hud-badge ${badgeClass}`}>{badgeState}</span>
        <span className="hud-zone">{zone}</span>
      </div>
      <dl className="hud-metrics">
        <div className="hud-metric">
          <dt>FPS</dt>
          <dd>{Number(fps).toFixed(1)}</dd>
        </div>
        <div className="hud-metric">
          <dt>Recoil</dt>
          <dd>{Number(verticalRecoilDeg).toFixed(1)}°</dd>
        </div>
        <div className="hud-metric">
          <dt>Sync</dt>
          <dd>{syncOffsetMs}ms</dd>
        </div>
        <div className="hud-metric">
          <dt>Zone Δ</dt>
          <dd>
            {regionalVariance >= 0 ? `+${regionalVariance}°` : `${regionalVariance}°`}
          </dd>
        </div>
      </dl>
    </aside>
  );
}
