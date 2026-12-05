import { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { SwipeDeck } from '../components/SwipeDeck.jsx';
import { computeAsymmetricScore, computeSwipeSummary } from '../utils/scoring.js';

const MOCK_PROFILES = [
  {
    profileId: 'p-1',
    name: 'Minh Anh',
    age: 22,
    archetype: 'Cà Phê Đêm',
    tagline: 'Đi uống matcha lúc 11h đêm.',
    bio: 'Thích đi dạo phố đi bộ.',
    greenFlags: ['Đúng giờ'],
    redFlags: ['Seen lâu'],
    avatarGradient: 'linear-gradient(135deg, #f43f5e, #fb923c)',
    initials: 'MA',
    order: 1,
  },
  {
    profileId: 'p-2',
    name: 'Quốc Bảo',
    age: 24,
    archetype: 'Dev Thức Khuya',
    tagline: 'Fix bug hộ miễn phí.',
    bio: 'Backend engineer hệ đêm.',
    greenFlags: ['Biết lắng nghe'],
    redFlags: ['Thức khuya'],
    avatarGradient: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
    initials: 'QB',
    order: 2,
  },
  {
    profileId: 'p-3',
    name: 'Thảo Vy',
    age: 21,
    archetype: 'Tri Kỷ Cuối Tuần',
    tagline: 'Xem phim suất khuya.',
    bio: 'Mọt phim A24.',
    greenFlags: ['Chụp ảnh đẹp'],
    redFlags: ['Lặn mùa thi'],
    avatarGradient: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
    initials: 'TV',
    order: 3,
  },
];

function StatefulSwipeDeckHarness({ initialHistory = [] }) {
  const [history, setHistory] = useState(initialHistory);

  const deckApi = {
    profiles: MOCK_PROFILES,
    history,
    submitting: false,
    recordSwipe: async (profile, action) => {
      const record = {
        swipeId: `sw-${history.length + 1}`,
        profileId: profile.profileId,
        profileName: profile.name,
        action,
        direction: action === 'LIKE' ? 'right' : action === 'NOPE' ? 'left' : 'up',
      };
      setHistory((prev) => [...prev, record]);
      return record;
    },
    undoLastSwipe: async () => {
      if (history.length === 0) return null;
      const last = history[history.length - 1];
      setHistory((prev) => prev.slice(0, -1));
      return last;
    },
    resetDeck: async () => setHistory([]),
  };

  return (
    <MemoryRouter>
      <SwipeDeck deckApiOverride={deckApi} />
    </MemoryRouter>
  );
}

describe('Asymmetric Score Derived State (scoring.js)', () => {
  it('computes asymmetric score accurately for LIKE (+10), SUPERLIKE (+25), and NOPE (-5)', () => {
    const history = [
      { profileId: 'p-1', action: 'LIKE' },
      { profileId: 'p-2', action: 'NOPE' },
      { profileId: 'p-3', action: 'SUPERLIKE' },
    ];

    expect(computeAsymmetricScore(history)).toBe(30);
    expect(computeSwipeSummary(history)).toEqual({
      total: 3,
      likes: 1,
      superlikes: 1,
      nopes: 1,
      score: 30,
    });
  });

  it('recalculates derived score immediately when LIFO stack pops last item', () => {
    const fullHistory = [
      { profileId: 'p-1', action: 'LIKE' },
      { profileId: 'p-2', action: 'NOPE' },
    ];
    expect(computeAsymmetricScore(fullHistory)).toBe(5);
    expect(computeAsymmetricScore(fullHistory.slice(0, -1))).toBe(10);
  });
});

describe('SwipeDeck — Dual Keyboard/Pointer Gestures, LIFO Undo & WCAG 2.2 AA', () => {
  it('supports keyboard navigation (ArrowRight, ArrowLeft, ArrowUp) and LIFO Undo via Backspace', async () => {
    render(<StatefulSwipeDeckHarness />);

    const deckRegion = screen.getByLabelText(/Bộ thẻ Hẹn Hò Nhưng Không Yêu/i);
    expect(screen.getByText(/Minh Anh/i)).toBeInTheDocument();

    // ArrowRight -> LIKE Minh Anh (+10)
    fireEvent.keyDown(deckRegion, { key: 'ArrowRight' });
    await waitFor(() => {
      expect(screen.getByTestId('active-profile-card')).toHaveTextContent('Quốc Bảo');
    });
    expect(screen.getByText(/Điểm bất đối xứng:/i)).toHaveTextContent('10');

    // ArrowLeft -> NOPE Quốc Bảo (-5 -> total 5)
    fireEvent.keyDown(deckRegion, { key: 'ArrowLeft' });
    await waitFor(() => {
      expect(screen.getByTestId('active-profile-card')).toHaveTextContent('Thảo Vy');
    });
    expect(screen.getByText(/Điểm bất đối xứng:/i)).toHaveTextContent('5');

    // Backspace -> LIFO Undo restores Quốc Bảo and recalculates score back to 10
    fireEvent.keyDown(deckRegion, { key: 'Backspace' });
    await waitFor(() => {
      expect(screen.getByTestId('active-profile-card')).toHaveTextContent('Quốc Bảo');
    });
    expect(screen.getByText(/Điểm bất đối xứng:/i)).toHaveTextContent('10');

    // ArrowUp -> SUPERLIKE Quốc Bảo (+25 -> total 35)
    fireEvent.keyDown(deckRegion, { key: 'ArrowUp' });
    await waitFor(() => {
      expect(screen.getByTestId('active-profile-card')).toHaveTextContent('Thảo Vy');
    });
    expect(screen.getByText(/Điểm bất đối xứng:/i)).toHaveTextContent('35');
  });

  it('supports pointer drag gestures (dx > 50 -> LIKE, dx < -50 -> NOPE)', async () => {
    const recordSwipe = vi.fn(async (profile, action) => ({
      swipeId: 'sw-ptr',
      profileId: profile.profileId,
      profileName: profile.name,
      action,
    }));

    const deckApi = {
      profiles: MOCK_PROFILES,
      history: [],
      submitting: false,
      recordSwipe,
      undoLastSwipe: vi.fn(),
      resetDeck: vi.fn(),
    };

    render(
      <MemoryRouter>
        <SwipeDeck deckApiOverride={deckApi} />
      </MemoryRouter>
    );

    const card = screen.getByTestId('active-profile-card');

    // Drag right > 50px -> LIKE
    fireEvent.pointerDown(card, { clientX: 100, clientY: 200 });
    fireEvent.pointerUp(card, { clientX: 180, clientY: 205 });

    await waitFor(() => {
      expect(recordSwipe).toHaveBeenCalledWith(MOCK_PROFILES[0], 'LIKE');
    });

    // Drag left < -50px -> NOPE
    fireEvent.pointerDown(card, { clientX: 200, clientY: 200 });
    fireEvent.pointerUp(card, { clientX: 120, clientY: 200 });

    await waitFor(() => {
      expect(recordSwipe).toHaveBeenCalledWith(MOCK_PROFILES[0], 'NOPE');
    });
  });

  it('exposes accessible aria-labels on all 4 action buttons and renders empty deck state', async () => {
    render(<StatefulSwipeDeckHarness />);

    const nopeBtn = screen.getByRole('button', { name: /Bỏ qua hồ sơ hiện tại/i });
    const undoBtn = screen.getByRole('button', { name: /Hoàn tác lượt vuốt gần nhất/i });
    const superBtn = screen.getByRole('button', { name: /Siêu thích hồ sơ hiện tại/i });
    const likeBtn = screen.getByRole('button', { name: /^Thích hồ sơ hiện tại/i });

    expect(nopeBtn).toBeEnabled();
    expect(undoBtn).toBeDisabled();
    expect(superBtn).toBeEnabled();
    expect(likeBtn).toBeEnabled();

    // Swipe through all 3 profiles
    fireEvent.click(likeBtn);
    await waitFor(() => expect(undoBtn).toBeEnabled());
    fireEvent.click(nopeBtn);
    await waitFor(() =>
      expect(screen.getByTestId('active-profile-card')).toHaveTextContent('Thảo Vy')
    );
    fireEvent.click(superBtn);

    await waitFor(() => {
      expect(screen.getByTestId('empty-deck-state')).toBeInTheDocument();
    });
  });
});
