import { useEffect, useState } from 'react';
import { getTodayLocalDate } from '../lib/dates';
import type { LocalDateString } from '../types/models';

/**
 * Returns the current local date ('YYYY-MM-DD') and updates automatically
 * across midnight, window focus, and visibility changes.
 */
export function useTodayDate(): LocalDateString {
  const [today, setToday] = useState<LocalDateString>(() => getTodayLocalDate());

  useEffect(() => {
    let timerId: number | undefined;

    const syncAndSchedule = () => {
      const current = getTodayLocalDate();
      setToday((prev) => (prev === current ? prev : current));

      const now = new Date();
      const nextMidnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1,
        0,
        0,
        1,
        0
      );
      const msUntilMidnight = Math.max(1000, nextMidnight.getTime() - now.getTime());
      window.clearTimeout(timerId);
      timerId = window.setTimeout(syncAndSchedule, msUntilMidnight);
    };

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        syncAndSchedule();
      }
    };

    syncAndSchedule();
    window.addEventListener('focus', syncAndSchedule);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      window.clearTimeout(timerId);
      window.removeEventListener('focus', syncAndSchedule);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, []);

  return today;
}
