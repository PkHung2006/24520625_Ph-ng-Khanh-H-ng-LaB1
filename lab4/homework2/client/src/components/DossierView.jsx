import { useMemo } from 'react';
import { useParams, Link } from 'react-router';
import { useDossier } from '../hooks/useDossier.js';
import { useAppealSlaTimer } from '../hooks/useAppealSlaTimer.js';
import { computeMatrix } from '../utils/computeMatrix.js';
import DossierSkeleton from './DossierSkeleton.jsx';
import SimpleForm from './SimpleForm.jsx';

export default function DossierView() {
  const { playerID } = useParams();
  const { dossier, serverTime, loading, notFound, error } = useDossier(playerID);

  // Synchronous derived state computation during render pass
  const matrix = useMemo(() => computeMatrix(dossier), [dossier]);

  // Zero-drift SLA countdown synchronized against system clock delta & visibilitychange
  const sla = useAppealSlaTimer(dossier?.slaDeadline, serverTime);

  if (loading) {
    return <DossierSkeleton />;
  }

  if (notFound) {
    return (
      <section className="status-card status-404" role="alert">
        <h2>404: Player Dossier Not Found</h2>
        <p>
          No tribunal record exists for player ID <code>{playerID}</code>.
        </p>
        <Link className="btn-secondary" to="/dossier/himass">
          Return to Himass Dossier
        </Link>
      </section>
    );
  }

  if (error || !dossier) {
    return (
      <section className="status-card status-error" role="alert">
        <h2>Unable to Load Dossier</h2>
        <p>{error || 'Please ensure the Express backend server is running on port 4000.'}</p>
      </section>
    );
  }

  return (
    <article className="dossier-article">
      <header className="dossier-header">
        <div>
          <p className="case-code">{dossier.caseCode}</p>
          <h2>{dossier.playerName}</h2>
        </div>
        <span className="status-pill">{dossier.status}</span>
      </header>

      <section
        className={`sla-banner ${sla.isExpired ? 'sla-expired' : ''}`}
        aria-label="Appeal SLA countdown"
      >
        <div>
          <p className="sla-label">Appeal Submission SLA Window (Zero-Drift Clock)</p>
          <p className="sla-sub">
            Last server sync: {new Date(sla.lastSyncedAt).toLocaleTimeString()} · Auto-resyncs on
            tab focus
          </p>
        </div>
        <div className="sla-clock-wrap">
          <time className="sla-clock" aria-live="off">
            {sla.formatted}
          </time>
          {sla.isExpired && (
            <span role="status" className="sla-expired-tag">
              Window Expired
            </span>
          )}
        </div>
      </section>

      <section className="panel" aria-labelledby="dossier-summary-heading">
        <h3 id="dossier-summary-heading">Case Dossier Details</h3>
        <dl className="dossier-dl">
          <div className="dl-row">
            <dt>Player ID</dt>
            <dd>{dossier.playerID}</dd>
          </div>
          <div className="dl-row">
            <dt>Team</dt>
            <dd>{dossier.team}</dd>
          </div>
          <div className="dl-row">
            <dt>Role</dt>
            <dd>{dossier.role}</dd>
          </div>
          <div className="dl-row">
            <dt>Allegation</dt>
            <dd>{dossier.allegation}</dd>
          </div>
          <div className="dl-row">
            <dt>Ruling Summary</dt>
            <dd>{dossier.rulingSummary}</dd>
          </div>
          <div className="dl-row">
            <dt>Appeal SLA Deadline</dt>
            <dd>{new Date(dossier.slaDeadline).toLocaleString()}</dd>
          </div>
        </dl>
      </section>

      {matrix && (
        <section className="panel" aria-labelledby="matrix-heading">
          <div className="matrix-header">
            <h3 id="matrix-heading">Disproportionality Derived Matrix</h3>
            <span
              className={`severity-badge severity-${
                matrix.compositeIndex >= 3
                  ? 'high'
                  : matrix.compositeIndex >= 1.8
                    ? 'medium'
                    : 'low'
              }`}
            >
              Index {matrix.compositeIndex}x · {matrix.severity}
            </span>
          </div>

          <div className="table-wrap">
            <table className="matrix-table">
              <thead>
                <tr>
                  <th scope="col">Dimension</th>
                  <th scope="col">Issued Penalty</th>
                  <th scope="col">Rulebook Baseline</th>
                  <th scope="col">Disparity Factor</th>
                </tr>
              </thead>
              <tbody>
                {matrix.rows.map((row) => (
                  <tr key={row.dimension}>
                    <td>{row.dimension}</td>
                    <td>{row.issued}</td>
                    <td>{row.baseline}</td>
                    <td className="ratio-cell">{row.ratio}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <SimpleForm
        key={dossier.playerID}
        playerID={dossier.playerID}
        playerName={dossier.playerName}
        disabled={sla.isExpired}
      />
    </article>
  );
}
