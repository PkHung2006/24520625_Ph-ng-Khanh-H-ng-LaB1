import { useState, useEffect } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

export function useDossier(playerID) {
  const [dossier, setDossier] = useState(null);
  const [serverTime, setServerTime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!playerID) return;

    const controller = new AbortController();

    async function fetchDossier() {
      setLoading(true);
      setNotFound(false);
      setError(null);

      try {
        const res = await fetch(
          `${API_BASE}/api/dossiers/${encodeURIComponent(playerID)}`,
          { signal: controller.signal }
        );

        if (res.status === 404) {
          if (!controller.signal.aborted) {
            setDossier(null);
            setNotFound(true);
          }
          return;
        }

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}: Failed to load dossier`);
        }

        const payload = await res.json();
        if (!controller.signal.aborted) {
          setDossier(payload.dossier);
          setServerTime(payload.serverTime);
        }
      } catch (err) {
        if (!controller.signal.aborted && err.name !== 'AbortError') {
          setDossier(null);
          setError(err.message || 'Unexpected network error');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchDossier();

    return () => controller.abort();
  }, [playerID]);

  return { dossier, serverTime, loading, notFound, error };
}
