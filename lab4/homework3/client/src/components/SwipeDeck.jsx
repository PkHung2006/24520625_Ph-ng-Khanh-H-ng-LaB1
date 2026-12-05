import { useState } from 'react';
import { useOutletContext, Link } from 'react-router';
import { computeSwipeSummary } from '../utils/scoring.js';

const DIRECTION_TO_ACTION = {
  left: 'NOPE',
  right: 'LIKE',
  up: 'SUPERLIKE',
};

const SWIPE_THRESHOLD_X = 50;
const SWIPE_THRESHOLD_Y = 60;

export function SwipeDeck({ deckApiOverride = null }) {
  const outletContext = useOutletContext();
  const {
    profiles,
    history,
    submitting,
    recordSwipe,
    undoLastSwipe,
    resetDeck,
  } = deckApiOverride || outletContext;

  // Pointer gesture tracking state (Slide 31)
  const [startPos, setStartPos] = useState(null);
  const [dragOffset, setDragOffset] = useState({ dx: 0, dy: 0 });
  const [statusMessage, setStatusMessage] = useState('');

  // Derived state computed synchronously during render (zero useEffect)
  const swipedIds = new Set(history.map((item) => item.profileId));
  const remainingProfiles = profiles.filter((p) => !swipedIds.has(p.profileId));
  const currentProfile = remainingProfiles[0] ?? null;
  const nextProfile = remainingProfiles[1] ?? null;
  const summary = computeSwipeSummary(history);

  const swipe = async (direction) => {
    if (!currentProfile || submitting) return;
    const action = DIRECTION_TO_ACTION[direction];
    if (!action) return;

    const saved = await recordSwipe(currentProfile, action);
    if (saved) {
      setStatusMessage(`Đã ${action} hồ sơ ${currentProfile.name}.`);
    }
  };

  const handleUndo = async () => {
    if (history.length === 0 || submitting) return;
    const undone = await undoLastSwipe();
    if (undone) {
      setStatusMessage(`Đã hoàn tác thao tác ${undone.action} với ${undone.profileName || undone.profileId}.`);
    }
  };

  // Dual Event Listener #1: Keyboard Navigation Mapping (Slide 31)
  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      swipe('left');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      swipe('right');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      swipe('up');
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      handleUndo();
    }
  };

  // Dual Event Listener #2: Pointer Event Gesture Tracking (Slide 31)
  const handlePointerDown = (e) => {
    if (!currentProfile || submitting) return;
    setStartPos({ x: e.clientX, y: e.clientY });
    setDragOffset({ dx: 0, dy: 0 });
  };

  const handlePointerMove = (e) => {
    if (!startPos) return;
    setDragOffset({
      dx: e.clientX - startPos.x,
      dy: e.clientY - startPos.y,
    });
  };

  const handlePointerUp = (e) => {
    if (!startPos) return;
    const dx = e.clientX - startPos.x;
    const dy = e.clientY - startPos.y;

    setStartPos(null);
    setDragOffset({ dx: 0, dy: 0 });

    if (dx > SWIPE_THRESHOLD_X) {
      swipe('right');
    } else if (dx < -SWIPE_THRESHOLD_X) {
      swipe('left');
    } else if (dy < -SWIPE_THRESHOLD_Y) {
      swipe('up');
    }
  };

  const handlePointerCancel = () => {
    setStartPos(null);
    setDragOffset({ dx: 0, dy: 0 });
  };

  // Visual drag stamp derived synchronously from dragOffset
  const dragIntent =
    dragOffset.dx > SWIPE_THRESHOLD_X
      ? 'LIKE'
      : dragOffset.dx < -SWIPE_THRESHOLD_X
        ? 'NOPE'
        : dragOffset.dy < -SWIPE_THRESHOLD_Y
          ? 'SUPERLIKE'
          : null;

  const cardTransform = startPos
    ? `translate3d(${dragOffset.dx}px, ${dragOffset.dy}px, 0) rotate(${dragOffset.dx * 0.05}deg)`
    : 'translate3d(0, 0, 0) rotate(0deg)';

  return (
    <section
      className="swipe-deck-container"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="Bộ thẻ Hẹn Hò Nhưng Không Yêu — dùng phím mũi tên, Backspace hoặc kéo thẻ"
    >
      <div className="deck-stats-bar" aria-live="polite">
        <span>
          Còn lại: <strong>{remainingProfiles.length}</strong> / {profiles.length}
        </span>
        <span>
          LIFO Stack: <strong>{history.length}</strong>
        </span>
        <span>
          Điểm bất đối xứng: <strong>{summary.score}</strong>
        </span>
      </div>

      {currentProfile ? (
        <div className="card-stack">
          {nextProfile && (
            <article className="swipe-card next-card" aria-hidden="true">
              <div
                className="card-banner"
                style={{ background: nextProfile.avatarGradient }}
              >
                <span className="card-initials">{nextProfile.initials}</span>
              </div>
              <div className="card-body">
                <h3>
                  {nextProfile.name}, {nextProfile.age}
                </h3>
                <p className="card-archetype">{nextProfile.archetype}</p>
              </div>
            </article>
          )}

          <article
            className={`swipe-card active-card ${startPos ? 'is-dragging' : ''}`}
            style={{ transform: cardTransform }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            data-testid="active-profile-card"
          >
            {dragIntent && (
              <span className={`drag-stamp stamp-${dragIntent.toLowerCase()}`}>
                {dragIntent}
              </span>
            )}

            <div
              className="card-banner"
              style={{ background: currentProfile.avatarGradient }}
            >
              <span className="card-initials">{currentProfile.initials}</span>
              <span className="card-archetype-pill">{currentProfile.archetype}</span>
            </div>

            <div className="card-body">
              <header className="card-title-row">
                <h2>
                  {currentProfile.name}, <span>{currentProfile.age}</span>
                </h2>
              </header>

              <p className="card-tagline">&ldquo;{currentProfile.tagline}&rdquo;</p>
              <p className="card-bio">{currentProfile.bio}</p>

              <dl className="flags-grid">
                <div className="flag-box green">
                  <dt>Green Flags</dt>
                  <dd>
                    <ul>
                      {currentProfile.greenFlags.map((flag) => (
                        <li key={flag}>{flag}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
                <div className="flag-box red">
                  <dt>Red Flags</dt>
                  <dd>
                    <ul>
                      {currentProfile.redFlags.map((flag) => (
                        <li key={flag}>{flag}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              </dl>
            </div>
          </article>
        </div>
      ) : (
        <div className="empty-state deck-finished" data-testid="empty-deck-state">
          <h2>Đã hết hồ sơ trong bộ thẻ!</h2>
          <p>
            Điểm bất đối xứng cuối cùng: <strong>{summary.score}</strong> ({summary.likes} Like,{' '}
            {summary.superlikes} Super Like, {summary.nopes} Nope)
          </p>
          <div className="empty-actions">
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0 || submitting}
              className="btn-secondary"
              aria-label="Hoàn tác thẻ vừa vuốt cuối cùng"
            >
              Undo thẻ cuối (Backspace)
            </button>
            <button
              type="button"
              onClick={resetDeck}
              disabled={submitting}
              className="btn-primary"
              aria-label="Đặt lại toàn bộ bộ thẻ để vuốt lại"
            >
              Chơi lại từ đầu
            </button>
            <Link to="/history" className="btn-secondary">
              Xem chi tiết lịch sử
            </Link>
          </div>
        </div>
      )}

      <div className="action-controls" role="group" aria-label="Các nút thao tác vuốt thẻ">
        <button
          type="button"
          className="action-btn btn-nope"
          onClick={() => swipe('left')}
          disabled={!currentProfile || submitting}
          aria-label="Bỏ qua hồ sơ hiện tại (Nope - Phím mũi tên trái)"
        >
          <span aria-hidden="true">✕</span>
          <small>Nope (-5)</small>
        </button>

        <button
          type="button"
          className="action-btn btn-undo"
          onClick={handleUndo}
          disabled={history.length === 0 || submitting}
          aria-label="Hoàn tác lượt vuốt gần nhất (Undo - Phím Backspace)"
        >
          <span aria-hidden="true">↺</span>
          <small>Undo</small>
        </button>

        <button
          type="button"
          className="action-btn btn-superlike"
          onClick={() => swipe('up')}
          disabled={!currentProfile || submitting}
          aria-label="Siêu thích hồ sơ hiện tại (Super Like - Phím mũi tên lên)"
        >
          <span aria-hidden="true">★</span>
          <small>Super (+25)</small>
        </button>

        <button
          type="button"
          className="action-btn btn-like"
          onClick={() => swipe('right')}
          disabled={!currentProfile || submitting}
          aria-label="Thích hồ sơ hiện tại (Like - Phím mũi tên phải)"
        >
          <span aria-hidden="true">♥</span>
          <small>Like (+10)</small>
        </button>
      </div>

      <p className="keyboard-hints">
        Phím tắt: <kbd>←</kbd> Nope · <kbd>→</kbd> Like · <kbd>↑</kbd> Super Like ·{' '}
        <kbd>Backspace</kbd> Undo · Hoặc kéo thẻ trực tiếp
      </p>

      <div className="sr-only" role="status" aria-live="polite">
        {statusMessage}
      </div>
    </section>
  );
}
