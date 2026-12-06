import {useEffect, useState} from 'react';

/** Seconds remaining until `targetMs` (epoch). Ticks once per second; stops at 0. */
export const useCountdown = (targetMs: number): number => {
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    Math.max(0, Math.ceil((targetMs - Date.now()) / 1000)),
  );

  useEffect(() => {
    const computeRemaining = () => Math.max(0, Math.ceil((targetMs - Date.now()) / 1000));

    setSecondsLeft(computeRemaining());
    if (!targetMs || targetMs <= Date.now()) {
      return;
    }

    const id = setInterval(() => {
      const next = computeRemaining();
      setSecondsLeft(next);
      if (next <= 0) {
        clearInterval(id);
      }
    }, 1000);

    return () => clearInterval(id);
  }, [targetMs]);

  return secondsLeft;
};

export const formatClock = (totalSeconds: number): string => {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};