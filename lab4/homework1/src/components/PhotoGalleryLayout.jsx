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
            <div>
              <p className="brand-title">Photo &amp; Evidence Gallery</p>
              <p className="brand-subtitle">
                Multi-Route Evidence Archive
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
        <p>Photo &amp; Evidence Gallery — Built with React 19, React Router v7 &amp; Native CSS Grid.</p>
      </footer>
    </div>
  );
}
