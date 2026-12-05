import { NavLink, Outlet } from 'react-router';

const CASE_LINKS = [
  { id: 'himass', label: 'Himass', subtitle: 'Cerberus Esports · FP-2026-HM01' },
  { id: 'tanvuu', label: 'TanVuu', subtitle: 'Team Flash · FP-2026-TV02' },
];

export default function FairPlayAppealPortal() {
  return (
    <div className="portal-shell">
      <header className="portal-header">
        <div>
          <p className="portal-eyebrow">Esports Fair-Play Tribunal</p>
          <h1>Player Appeal Dossier Portal</h1>
        </div>
        <span className="portal-badge">React Router v7 · Live API</span>
      </header>

      <div className="portal-grid">
        <aside className="portal-sidebar" aria-label="Player case dossiers">
          <h2 className="sidebar-heading">Active Case Dossiers</h2>
          <nav className="dossier-nav">
            {CASE_LINKS.map((item) => (
              <NavLink
                key={item.id}
                to={`/dossier/${item.id}`}
                className={({ isActive }) =>
                  isActive ? 'dossier-link active' : 'dossier-link'
                }
              >
                <span className="link-name">{item.label}</span>
                <span className="link-sub">{item.subtitle}</span>
              </NavLink>
            ))}

            <NavLink
              to="/dossier/unknown-player"
              className={({ isActive }) =>
                isActive ? 'dossier-link dossier-link-muted active' : 'dossier-link dossier-link-muted'
              }
            >
              <span className="link-name">Test 404 Boundary</span>
              <span className="link-sub">/dossier/unknown-player</span>
            </NavLink>
          </nav>
        </aside>

        <main className="portal-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
