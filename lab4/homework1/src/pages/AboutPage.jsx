export default function AboutPage() {
  return (
    <section aria-labelledby="about-heading" className="prose-panel">
      <h1 id="about-heading">Architecture &amp; Compliance Methodology</h1>
      <p className="page-lead">
        This multi-route SPA demonstrates modern React 19 and React Router v7 patterns
        for verified photo and evidence archival.
      </p>

      <dl className="spec-list">
        <div>
          <dt>Routing Engine</dt>
          <dd>React Router v7 with nested <code>&lt;Outlet /&gt;</code> and <code>useSearchParams()</code>.</dd>
        </div>
        <div>
          <dt>Layout System</dt>
          <dd>Native responsive CSS Grid with explicit image dimensions for CLS = 0.</dd>
        </div>
        <div>
          <dt>Modal Lightbox</dt>
          <dd>Native HTML5 <code>&lt;dialog&gt;</code> element with WCAG 2.2 AA focus management.</dd>
        </div>
      </dl>
    </section>
  );
}
