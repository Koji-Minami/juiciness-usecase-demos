import { useEffect, useRef, useState } from 'react';
import { useLocale } from '../../i18n/LocaleProvider';
import { specimenAttr } from './Specimen';

export function AnimatedYen({
  value,
  className = '',
  annotate = false,
}: {
  value: number;
  className?: string;
  annotate?: boolean;
}) {
  const { formatYen } = useLocale();
  const [display, setDisplay] = useState(value);
  const frameRef = useRef<number | null>(null);
  const fromRef = useRef(value);

  useEffect(() => {
    const from = fromRef.current;
    const to = value;
    if (from === to) return;

    const start = performance.now();
    const duration = 720;
    const overshoot = to + Math.sign(to - from || 1) * Math.max(800, Math.abs(to - from) * 0.35);

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      let next: number;
      if (t < 0.62) {
        const p = t / 0.62;
        const eased = 1 - (1 - p) ** 3;
        next = from + (overshoot - from) * eased;
      } else {
        const p = (t - 0.62) / 0.38;
        const eased = 1 - (1 - p) ** 2;
        next = overshoot + (to - overshoot) * eased;
      }
      setDisplay(Math.round(next));
      if (t < 1) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = to;
        setDisplay(to);
      }
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [value]);

  return (
    <span
      className={`tabular-nums ${className}`}
      aria-live="polite"
      {...(annotate
        ? specimenAttr('状態の誤読', '金額オーバーシュート', '確定前に実際より大きい中間値が読み上げられる')
        : {})}
    >
      {formatYen(display)}
    </span>
  );
}
