import { useState, useEffect, useRef, useCallback } from 'react';

const REPLY_TIMEOUT_MS = 5000;

/**
 * Abortable promise that rejects with an AbortError if `signal` aborts
 * before the 5-second ghosting deadline expires.
 */
function waitForGhostTimeout(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Pending reply aborted', 'AbortError'));
      return;
    }

    const timerId = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve('GHOSTED');
    }, ms);

    const onAbort = () => {
      clearTimeout(timerId);
      reject(new DOMException('Pending reply aborted', 'AbortError'));
    };

    signal.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * 'Seen Không Rep' 5s Ghosting Timer & AbortController Hook.
 * - Sending a message starts a 5s reply countdown inside useEffect.
 * - Switching activeTarget (e.g. to 'AI_DO') or unmounting aborts pending promises cleanly.
 */
export function useGhostingTimer(activeTarget, onGhostTimeout) {
  const [status, setStatus] = useState('IDLE'); // 'IDLE' | 'WAITING' | 'REPLIED' | 'GHOSTED' | 'ABORTED'
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [pendingMessage, setPendingMessage] = useState(null);

  const onGhostTimeoutRef = useRef(onGhostTimeout);
  const activeControllerRef = useRef(null);
  const prevTargetRef = useRef(activeTarget);

  useEffect(() => {
    onGhostTimeoutRef.current = onGhostTimeout;
  }, [onGhostTimeout]);

  // If the user switches target (e.g., to 'AI_DO') while waiting, abort and mark ABORTED
  useEffect(() => {
    if (prevTargetRef.current !== activeTarget) {
      prevTargetRef.current = activeTarget;
      if (activeControllerRef.current) {
        activeControllerRef.current.abort();
        activeControllerRef.current = null;
        setPendingMessage(null);
        setSecondsLeft(0);
        setStatus('ABORTED');
      }
    }
  }, [activeTarget]);

  // 5-second reply timer managed strictly inside useEffect with AbortController cleanup
  useEffect(() => {
    if (!pendingMessage) return undefined;

    const controller = new AbortController();
    activeControllerRef.current = controller;

    const deadline = Date.now() + REPLY_TIMEOUT_MS;
    setStatus('WAITING');
    setSecondsLeft(Math.ceil(REPLY_TIMEOUT_MS / 1000));

    const tickId = setInterval(() => {
      if (controller.signal.aborted) return;
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSecondsLeft(remaining);
    }, 200);

    const runGhostWatcher = async () => {
      try {
        await waitForGhostTimeout(REPLY_TIMEOUT_MS, controller.signal);
        if (!controller.signal.aborted) {
          setStatus('GHOSTED');
          setSecondsLeft(0);
          setPendingMessage(null);
          onGhostTimeoutRef.current?.();
        }
      } catch (err) {
        if (err.name !== 'AbortError' && !controller.signal.aborted) {
          console.error('Ghosting timer error:', err);
        }
      } finally {
        clearInterval(tickId);
        if (activeControllerRef.current === controller) {
          activeControllerRef.current = null;
        }
      }
    };

    runGhostWatcher();

    return () => {
      clearInterval(tickId);
      controller.abort();
      if (activeControllerRef.current === controller) {
        activeControllerRef.current = null;
      }
    };
  }, [pendingMessage]);

  const sendMessage = useCallback((text) => {
    const trimmed = String(text || '').trim();
    if (!trimmed) return;
    setPendingMessage({
      id: crypto.randomUUID(),
      text: trimmed,
      sentAt: Date.now(),
    });
  }, []);

  const simulateReply = useCallback(() => {
    if (!activeControllerRef.current) return;
    activeControllerRef.current.abort();
    activeControllerRef.current = null;
    setPendingMessage(null);
    setSecondsLeft(0);
    setStatus('REPLIED');
  }, []);

  const abortPending = useCallback(() => {
    if (!activeControllerRef.current) return;
    activeControllerRef.current.abort();
    activeControllerRef.current = null;
    setPendingMessage(null);
    setSecondsLeft(0);
    setStatus('ABORTED');
  }, []);

  return {
    status,
    secondsLeft,
    pendingMessage,
    sendMessage,
    simulateReply,
    abortPending,
  };
}
