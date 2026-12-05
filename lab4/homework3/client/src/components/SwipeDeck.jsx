import { useOutletContext } from 'react-router';
import { computeAsymmetricScore } from '../utils/scoring.js';

export function SwipeDeck() {
  const { profiles, history } = useOutletContext();
  const swipedIds = new Set(history.map((item) => item.profileId));
  const remainingProfiles = profiles.filter((p) => !swipedIds.has(p.profileId));
  const score = computeAsymmetricScore(history);

  return (
    <section className="deck-placeholder" aria-label="Khu vực Swipe Deck">
      <h2>Swipe Deck đã kết nối API</h2>
      <p>
        Tổng hồ sơ: <strong>{profiles.length}</strong> | Còn lại:{' '}
        <strong>{remainingProfiles.length}</strong> | Điểm hiện tại:{' '}
        <strong>{score}</strong>
      </p>
      <p className="muted">
        Sẵn sàng cho Sprint 3: Dual Keyboard/Pointer Gestures, LIFO Undo Stack &amp; Asymmetric Score UI.
      </p>
    </section>
  );
}
