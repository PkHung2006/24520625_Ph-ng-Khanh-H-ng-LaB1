import { NavLink, Outlet } from 'react-router';

export default function PhotoGalleryLayout() {
  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="site-header">
        <div className="header-inner">
          <div className="brand">
            <span className="brand-badge" aria-hidden="true">
              LAB 4
            </span>
            <div>
              <p className="brand-title">Photo &amp; Evidence Gallery</p>
              <p className="brand-subtitle">
                React Router v7 Multi-Route SPA
              </p>
            </div>
          </div>

          <nav className="primary-nav" aria-label="Primary navigation">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                isActive ? 'nav-link active' : 'nav-link'
              }
            >
              Gallery
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) =>
                isActive ? 'nav-link active' : 'nav-link'
              }
            >
              Methodology
            </NavLink>
          </nav>
        </div>
      </header>

      <main id="main-content" className="main-content">
        <Outlet />
      </main>

      <footer className="site-footer">
        <p>Lab 4 Homework 1 — Built with React 19, React Router v7 &amp; Native CSS Grid.</p>
      </footer>
    </div>
  );
}
