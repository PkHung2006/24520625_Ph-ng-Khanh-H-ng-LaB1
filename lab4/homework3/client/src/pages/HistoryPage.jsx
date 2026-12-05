import { useOutletContext, Link } from 'react-router';
import { computeSwipeSummary } from '../utils/scoring.js';

export function HistoryPage() {
  const { history, undoLastSwipe, resetDeck, submitting } = useOutletContext();
  const summary = computeSwipeSummary(history);

  return (
    <section className="history-section" aria-labelledby="history-heading">
      <div className="section-header">
        <h2 id="history-heading">Lịch sử vuốt &amp; Bảng điểm bất đối xứng</h2>
        <div className="history-actions">
          <button
            type="button"
            onClick={undoLastSwipe}
            disabled={history.length === 0 || submitting}
            className="btn-secondary"
            aria-label="Hoàn tác thao tác vuốt gần nhất"
          >
            Undo gần nhất
          </button>
          <button
            type="button"
            onClick={resetDeck}
            disabled={history.length === 0 || submitting}
            className="btn-danger"
            aria-label="Đặt lại toàn bộ lịch sử vuốt"
          >
            Đặt lại bộ thẻ
          </button>
        </div>
      </div>

      <dl className="metrics-grid">
        <div className="metric-card">
          <dt>Tổng lượt vuốt</dt>
          <dd>{summary.total}</dd>
        </div>
        <div className="metric-card">
          <dt>Like (+10)</dt>
          <dd>{summary.likes}</dd>
        </div>
        <div className="metric-card">
          <dt>Super Like (+25)</dt>
          <dd>{summary.superlikes}</dd>
        </div>
        <div className="metric-card">
          <dt>Nope (-5)</dt>
          <dd>{summary.nopes}</dd>
        </div>
        <div className="metric-card highlight">
          <dt>Tổng điểm</dt>
          <dd>{summary.score}</dd>
        </div>
      </dl>

      {history.length === 0 ? (
        <div className="empty-state">
          <p>Chưa có lượt vuốt nào trong LIFO Stack.</p>
          <Link to="/" className="btn-primary">
            Quay lại Swipe Deck
          </Link>
        </div>
      ) : (
        <ol className="history-list">
          {[...history].reverse().map((item, idx) => (
            <li key={item.swipeId || `${item.profileId}-${idx}`} className="history-item">
              <div>
                <strong>{item.profileName || item.profileId}</strong>
                <span className="muted"> ({item.direction})</span>
              </div>
              <span className={`action-pill action-${item.action.toLowerCase()}`}>
                {item.action}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
