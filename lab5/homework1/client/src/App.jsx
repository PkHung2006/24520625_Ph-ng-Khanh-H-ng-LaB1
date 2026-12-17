import { useEffect, useMemo, useState } from 'react';
import ReelCard from './components/ReelCard.jsx';

const PLAYERS = ['All', 'Himass', 'TanVuu'];
const STAGES = ['All', 'PGS Grand Finals', 'PGS Group Stage', 'VN Qualifiers'];

const FALLBACK_REELS = [
  {
    _id: 'local-1',
    title: 'Himass 60fps Handcam POV — Erangel Bridge Spray',
    creator: '@himass_pov',
    playerTag: 'Himass',
    tournamentStage: 'PGS Grand Finals',
    banTimelineDate: '2026-09-23',
    zone: 'SEA-VN',
    caption:
      'Raw 60fps handcam telemetry proving natural Beryl M762 vertical pull-down prior to Sept 23, 2026 KRAFTON ban. #JusticeForHimassTanVuu',
    audioTrack: 'Handcam Mic — PGS Grand Finals Match 4',
    videoUrl:
      'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    fps: 60.0,
    verticalRecoilDeg: 14.2,
    syncOffsetMs: 0,
    endorsements: 412,
  },
  {
    _id: 'local-2',
    title: 'TanVuu 60fps Handcam POV — Miramar Ridge Clutch',
    creator: '@tanvuu_pov',
    playerTag: 'TanVuu',
    tournamentStage: 'PGS Group Stage',
    banTimelineDate: '2026-09-23',
    zone: 'SEA-VN',
    caption:
      'Frame-locked 59.8fps mouse-pad & monitor sync verification during PGS Group Stage. #JusticeForHimassTanVuu',
    audioTrack: 'Booth Comms — PGS Group Stage Day 2',
    videoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    fps: 59.8,
    verticalRecoilDeg: 13.8,
    syncOffsetMs: 2,
    endorsements: 329,
  },
  {
    _id: 'local-3',
    title: 'Himass Jitter Check — Taego Compound Hold',
    creator: '@himass_pov',
    playerTag: 'Himass',
    tournamentStage: 'VN Qualifiers',
    banTimelineDate: '2026-09-23',
    zone: 'APAC-SG',
    caption:
      'Marginal 57.2fps capture frame jitter audit showing zero recoil macro signature. #JusticeForHimassTanVuu',
    audioTrack: 'Raw Capture Audio — VN Qualifiers',
    videoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    fps: 57.2,
    verticalRecoilDeg: 15.1,
    syncOffsetMs: 14,
    endorsements: 185,
  },
  {
    _id: 'local-4',
    title: 'TanVuu Desync Audit — Server Replay vs Handcam',
    creator: '@tanvuu_pov',
    playerTag: 'TanVuu',
    tournamentStage: 'PGS Grand Finals',
    banTimelineDate: '2026-09-23',
    zone: 'KR-SEOUL',
    caption:
      'Low-FPS (48.5fps) replay desync artifact demonstrating false-positive anti-cheat flag on Sept 23, 2026. #JusticeForHimassTanVuu',
    audioTrack: 'Replay Telemetry Audit — KR Server',
    videoUrl:
      'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    fps: 48.5,
    verticalRecoilDeg: 16.4,
    syncOffsetMs: 42,
    endorsements: 274,
  },
];

function getOrCreateVoterId() {
  const key = 'hw1_voter_id';
  let id = localStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID?.() ?? `voter-${Date.now()}-${Math.random()}`;
    localStorage.setItem(key, id);
  }
  return id;
}

export default function App() {
  const [reels, setReels] = useState([]);
  const [selectedPlayer, setSelectedPlayer] = useState('All');
  const [selectedStage, setSelectedStage] = useState('All');
  const [endorsedIds, setEndorsedIds] = useState(() => new Set());
  const [notices, setNotices] = useState({});
  const [offlineFallback, setOfflineFallback] = useState(false);

  // Fetch with AbortController teardown
  useEffect(() => {
    const controller = new AbortController();

    async function loadReels() {
      try {
        const res = await fetch('/api/v2/reels', { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setReels(data.length > 0 ? data : FALLBACK_REELS);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setReels(FALLBACK_REELS);
        setOfflineFallback(true);
      }
    }

    loadReels();
    return () => controller.abort();
  }, []);

  // Zero-Effect Derived Filtering (no secondary useEffect)
  const filteredReels = useMemo(() => {
    return reels.filter((reel) => {
      const matchPlayer =
        selectedPlayer === 'All' || reel.playerTag === selectedPlayer;
      const matchStage =
        selectedStage === 'All' || reel.tournamentStage === selectedStage;
      return matchPlayer && matchStage;
    });
  }, [reels, selectedPlayer, selectedStage]);

  const handleEndorse = async (id) => {
    if (offlineFallback || String(id).startsWith('local-')) {
      if (endorsedIds.has(id)) {
        setNotices((prev) => ({
          ...prev,
          [id]: 'HTTP 409 (Demo): You already endorsed this clip.',
        }));
        return;
      }
      setEndorsedIds((prev) => new Set(prev).add(id));
      setReels((prev) =>
        prev.map((item) =>
          item._id === id
            ? { ...item, endorsements: (item.endorsements ?? 0) + 1 }
            : item
        )
      );
      setNotices((prev) => ({ ...prev, [id]: 'Endorsement recorded (Demo).' }));
      return;
    }

    try {
      const res = await fetch(`/api/v2/reels/${id}/endorse`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-voter-id': getOrCreateVoterId(),
        },
      });

      if (res.status === 409) {
        setEndorsedIds((prev) => new Set(prev).add(id));
        setNotices((prev) => ({
          ...prev,
          [id]: 'Already endorsed (HTTP 409 Conflict — idempotent guard).',
        }));
        return;
      }

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const updated = await res.json();
      setEndorsedIds((prev) => new Set(prev).add(id));
      setReels((prev) => prev.map((item) => (item._id === id ? updated : item)));
      setNotices((prev) => ({
        ...prev,
        [id]: 'Petition signature recorded (+1).',
      }));
    } catch (err) {
      setNotices((prev) => ({
        ...prev,
        [id]: `Endorse failed: ${err.message}`,
      }));
    }
  };

  return (
    <div className="app-shell">
      <header className="filter-bar" aria-label="Evidence filters">
        <div className="filter-group" role="group" aria-label="Filter by player">
          {PLAYERS.map((player) => (
            <button
              key={player}
              type="button"
              className={`filter-btn ${selectedPlayer === player ? 'filter-btn--active' : ''}`}
              aria-pressed={selectedPlayer === player}
              onClick={() => setSelectedPlayer(player)}
            >
              {player}
            </button>
          ))}
        </div>

        <div
          className="filter-group"
          role="group"
          aria-label="Filter by tournament stage"
        >
          {STAGES.map((stage) => (
            <button
              key={stage}
              type="button"
              className={`filter-btn ${selectedStage === stage ? 'filter-btn--active' : ''}`}
              aria-pressed={selectedStage === stage}
              onClick={() => setSelectedStage(stage)}
            >
              {stage}
            </button>
          ))}
        </div>
      </header>

      {offlineFallback && (
        <div className="status-banner" role="status">
          Demo mode (start Express server + MongoDB for live idempotent $inc)
        </div>
      )}

      <main className="reels-feed" aria-label="#JusticeForHimassTanVuu Telemetry Reels">
        {filteredReels.length === 0 ? (
          <div className="empty-state" role="status">
            No evidence clips match the selected filters.
          </div>
        ) : (
          filteredReels.map((reel) => (
            <ReelCard
              key={reel._id}
              reel={reel}
              isEndorsed={endorsedIds.has(reel._id)}
              endorseNotice={notices[reel._id]}
              onEndorse={handleEndorse}
            />
          ))
        )}
      </main>
    </div>
  );
}
