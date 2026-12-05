import { useEffect, useMemo, useState } from 'react';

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
  const remainingMs = hasDeadline ? Math.max(0, deadlineMs - now) : null;

  useEffect(() => {
    const syncToSystemClock = () => setNow(Date.now());
    syncToSystemClock();

    if (!hasDeadline) return undefined;

    const intervalId = window.setInterval(syncToSystemClock, 1000);
    document.addEventListener('visibilitychange', syncToSystemClock);
    window.addEventListener('focus', syncToSystemClock);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', syncToSystemClock);
      window.removeEventListener('focus', syncToSystemClock);
    };
  }, [deadlineMs, hasDeadline]);

  return {
    hasDeadline,
    isExpired: hasDeadline && remainingMs === 0,
    remainingMs,
    formatted: hasDeadline ? formatDuration(remainingMs) : 'Chưa có thời hạn',
  };
}
