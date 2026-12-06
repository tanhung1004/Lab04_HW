import { useEffect, useMemo, useRef, useState } from 'react';

const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';

function formatDuration(milliseconds) {
  const totalSeconds = Math.ceil(milliseconds / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const clock = [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':');
  return days > 0 ? `${days} ngày ${clock}` : clock;
}

export default function useAppealSlaTimer(deadlineAt) {
  const deadlineMs = useMemo(() => {
    if (!deadlineAt) return Number.NaN;
    return new Date(deadlineAt).getTime();
  }, [deadlineAt]);
  const hasDeadline = Number.isFinite(deadlineMs);
  const [now, setNow] = useState(() => Date.now());
  const [clockStatus, setClockStatus] = useState(hasDeadline ? 'syncing' : 'unavailable');
  const offsetRef = useRef(0);
  const remainingMs = hasDeadline ? Math.max(0, deadlineMs - now) : null;

  useEffect(() => {
    let active = true;
    let currentRequest;

    const updateDisplay = () => setNow(Date.now() + offsetRef.current);

    const syncWithServer = async () => {
      currentRequest?.abort();
      const controller = new AbortController();
      currentRequest = controller;
      const requestStartedAt = Date.now();

      try {
        const response = await fetch(`${apiBaseUrl}/api/time`, { signal: controller.signal, cache: 'no-store' });
        const result = await response.json();
        const requestFinishedAt = Date.now();
        if (!response.ok || !Number.isFinite(result.serverTime)) throw new Error('Invalid server time response');

        if (!active) return;
        offsetRef.current = result.serverTime - ((requestStartedAt + requestFinishedAt) / 2);
        setClockStatus('synced');
        updateDisplay();
      } catch (error) {
        if (!active || error.name === 'AbortError') return;
        offsetRef.current = 0;
        setClockStatus('fallback');
        updateDisplay();
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') syncWithServer();
    };

    if (!hasDeadline) {
      setNow(Date.now());
      setClockStatus('unavailable');
      return undefined;
    }

    syncWithServer();
    const intervalId = window.setInterval(updateDisplay, 1000);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', syncWithServer);

    return () => {
      active = false;
      currentRequest?.abort();
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', syncWithServer);
    };
  }, [deadlineMs, hasDeadline]);

  return {
    hasDeadline,
    isExpired: hasDeadline && remainingMs === 0,
    remainingMs,
    formatted: hasDeadline ? formatDuration(remainingMs) : 'Chưa có thời hạn',
    isClockSynced: clockStatus === 'synced',
    clockStatus,
  };
}
