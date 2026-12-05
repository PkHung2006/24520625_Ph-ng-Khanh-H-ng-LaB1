import { useState, useEffect, useCallback } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

/**
 * Full-stack custom hook for Profiles & Swipe LIFO History (Slide 26).
 * Uses AbortController + signal.aborted guards in try/catch/finally.
 */
export function useSwipeDeckApi() {
  const [profiles, setProfiles] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const loadDeckData = async () => {
      setLoading(true);
      setError(null);

      try {
        const [profilesRes, swipesRes] = await Promise.all([
          fetch(`${API_BASE}/api/profiles`, { signal: controller.signal }),
          fetch(`${API_BASE}/api/swipes`, { signal: controller.signal }),
        ]);

        if (!profilesRes.ok) {
          throw new Error(`Failed to fetch profiles (HTTP ${profilesRes.status})`);
        }
        if (!swipesRes.ok) {
          throw new Error(`Failed to fetch swipe history (HTTP ${swipesRes.status})`);
        }

        const [profilesData, swipesData] = await Promise.all([
          profilesRes.json(),
          swipesRes.json(),
        ]);

        if (!controller.signal.aborted) {
          setProfiles(profilesData);
          setHistory(swipesData);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message || 'Không thể kết nối đến máy chủ API.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadDeckData();

    return () => controller.abort();
  }, [reloadTick]);

  const recordSwipe = useCallback(async (profile, action) => {
    if (!profile) return null;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/api/swipe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileId: profile.profileId,
          profileName: profile.name,
          action,
        }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || `Failed to save swipe (HTTP ${res.status})`);
      }

      const savedRecord = await res.json();
      setHistory((prev) => [...prev, savedRecord]);
      return savedRecord;
    } catch (err) {
      setError(err.message || 'Không thể lưu thao tác vuốt.');
      return null;
    } finally {
      setSubmitting(false);
    }
  }, []);

  const undoLastSwipe = useCallback(async () => {
    if (history.length === 0) return null;
    const lastSwipe = history[history.length - 1];
    setSubmitting(true);
    setError(null);

    try {
      if (lastSwipe.swipeId) {
        const res = await fetch(`${API_BASE}/api/swipe/${encodeURIComponent(lastSwipe.swipeId)}`, {
          method: 'DELETE',
        });

        if (!res.ok && res.status !== 404) {
          throw new Error(`Failed to undo swipe (HTTP ${res.status})`);
        }
      }

      setHistory((prev) => prev.slice(0, -1));
      return lastSwipe;
    } catch (err) {
      setError(err.message || 'Không thể hoàn tác thao tác gần nhất.');
      return null;
    } finally {
      setSubmitting(false);
    }
  }, [history]);

  const resetDeck = useCallback(async () => {
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/api/swipes`, { method: 'DELETE' });
      if (!res.ok) {
        throw new Error(`Failed to reset swipes (HTTP ${res.status})`);
      }
      setHistory([]);
    } catch (err) {
      setError(err.message || 'Không thể đặt lại bộ thẻ.');
    } finally {
      setSubmitting(false);
    }
  }, []);

  const reload = useCallback(() => {
    setReloadTick((n) => n + 1);
  }, []);

  return {
    profiles,
    history,
    loading,
    error,
    submitting,
    recordSwipe,
    undoLastSwipe,
    resetDeck,
    reload,
  };
}
