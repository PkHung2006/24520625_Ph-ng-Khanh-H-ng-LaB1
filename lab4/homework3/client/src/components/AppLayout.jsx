import { NavLink, Outlet } from 'react-router';
import { computeSwipeSummary } from '../utils/scoring.js';

export function AppLayout({ deckApi }) {
  const { history, loading, error, reload } = deckApi;
  const summary = computeSwipeSummary(history);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <span className="brand-badge">LAB 4 // HW3</span>
          <h1>Hẹn Hò Nhưng Không Yêu</h1>
        </div>

        <nav className="app-nav" aria-label="Điều hướng chính">
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Swipe Deck
          </NavLink>
          <NavLink
            to="/history"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Lịch sử ({summary.total})
          </NavLink>
        </nav>

        <div className="header-score" aria-live="polite">
          <span>Điểm cảm xúc:</span>
          <strong>{summary.score}</strong>
        </div>
      </header>

      {error && (
        <div className="error-banner" role="alert">
          <span>Lỗi kết nối: {error}</span>
          <button type="button" onClick={reload} className="btn-secondary">
            Thử lại
          </button>
        </div>
      )}

      <main className="app-main">
        {loading ? (
          <div className="skeleton-card" aria-busy="true" aria-live="polite">
            <div className="skeleton-banner" />
            <div className="skeleton-line wide" />
            <div className="skeleton-line medium" />
            <p className="sr-only">Đang tải danh sách hồ sơ...</p>
          </div>
        ) : (
          <Outlet context={deckApi} />
        )}
      </main>
    </div>
  );
}
