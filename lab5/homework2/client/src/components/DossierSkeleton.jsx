export default function DossierSkeleton() {
  return (
    <section
      className="dossier-skeleton"
      aria-busy="true"
      aria-live="polite"
      aria-label="Loading player dossier"
    >
      <div className="skeleton-bar skeleton-title" />
      <div className="skeleton-bar skeleton-subtitle" />
      <div className="skeleton-grid">
        <div className="skeleton-card" />
        <div className="skeleton-card" />
        <div className="skeleton-card" />
        <div className="skeleton-card" />
      </div>
      <div className="skeleton-table" />
    </section>
  );
}
