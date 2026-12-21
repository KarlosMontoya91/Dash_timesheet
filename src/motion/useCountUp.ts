import { useEffect, useRef, useState } from 'react';
import { useTimesheetStore } from '@/store/useTimesheetStore';

export function useCountUp(target: number, durationMs = 640): number {
  const reduceMotion = useTimesheetStore((s) => s.settings.reduceMotion);
  const replayKey = useTimesheetStore((s) => s.introReplayKey);
  const [value, setValue] = useState<number>(target);
  const prevTargetRef = useRef<number>(target);
  const lastReplayRef = useRef<number>(replayKey);

  useEffect(() => {
    const prefersReduced =
      reduceMotion ||
      (typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    if (prefersReduced) {
      setValue(target);
      prevTargetRef.current = target;
      lastReplayRef.current = replayKey;
      return;
    }

    const isReplay = lastReplayRef.current !== replayKey;
    const from = isReplay ? 0 : prevTargetRef.current === target ? 0 : prevTargetRef.current;
    prevTargetRef.current = target;
    lastReplayRef.current = replayKey;

    if (from === target) {
      setValue(target);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(from + (target - from) * eased);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setValue(target);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs, reduceMotion, replayKey]);

  return value;
}
