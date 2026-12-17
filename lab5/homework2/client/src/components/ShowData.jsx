const LABELS = {
  appealId: 'Appeal UUID',
  playerID: 'Player ID',
  appellantName: 'Appellant Name',
  contactEmail: 'Contact Email',
  appealGround: 'Appeal Ground',
  reason: 'Justification',
  evidenceUrl: 'Evidence URL',
  submittedAt: 'Submitted At',
};

export default function ShowData({ data }) {
  if (!data) return null;

  const entries = Object.keys(LABELS)
    .filter((key) => data[key] !== undefined && data[key] !== '')
    .map((key) => [
      LABELS[key],
      key === 'submittedAt' ? new Date(data[key]).toLocaleString() : String(data[key]),
    ]);

  return (
    <section className="submitted-inspector" aria-live="polite" aria-labelledby="show-data-heading">
      <h4 id="show-data-heading">Submitted Appeal Record (Persisted in MongoDB)</h4>
      <dl className="dossier-dl">
        {entries.map(([label, val]) => (
          <div key={label} className="dl-row">
            <dt>{label}</dt>
            <dd>{val}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
