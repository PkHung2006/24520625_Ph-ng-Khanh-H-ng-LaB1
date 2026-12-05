import { useState, useEffect } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

function formatCountdown(remainingMs) {
  const totalSeconds = Math.floor(Math.max(0, remainingMs) / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n) => String(n).padStart(2, '0');

  return {
    hours,
    minutes,
    seconds,
    formatted: `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`,
    isExpired: totalSeconds <= 0,
  };
}

export function useAppealSlaTimer(deadlineIso, initialServerTimeIso) {
  const deadlineMs = deadlineIso ? Date.parse(deadlineIso) : null;

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [serverSync, setServerSync] = useState(() => ({
    offsetMs: initialServerTimeIso ? Date.parse(initialServerTimeIso) - Date.now() : 0,
    syncedAt: initialServerTimeIso || new Date().toISOString(),
  }));

  useEffect(() => {
    if (!deadlineMs || Number.isNaN(deadlineMs)) {
      return undefined;
    }

    const activeControllers = new Set();

    const resyncTimerWithServer = async () => {
      // Immediate local clock tick for zero-drift display upon tab visibility
      setNowMs(Date.now());

      const controller = new AbortController();
      activeControllers.add(controller);
      try {
        const res = await fetch(`${API_BASE}/api/health`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!controller.signal.aborted && data?.serverTime) {
          const clientNow = Date.now();
          setServerSync({
            offsetMs: Date.parse(data.serverTime) - clientNow,
            syncedAt: data.serverTime,
          });
          setNowMs(clientNow);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          // Keep local system clock delta fallback silently
        }
      } finally {
        activeControllers.delete(controller);
      }
    };

    const intervalId = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        resyncTimerWithServer();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      activeControllers.forEach((c) => c.abort());
      activeControllers.clear();
    };
  }, [deadlineMs]);

  // Synchronous derived remaining time against absolute system clock delta
  const remainingMs =
    deadlineMs && !Number.isNaN(deadlineMs)
      ? Math.max(0, deadlineMs - (nowMs + serverSync.offsetMs))
      : 0;

  return {
    remainingMs,
    lastSyncedAt: serverSync.syncedAt,
    ...formatCountdown(remainingMs),
  };
}
