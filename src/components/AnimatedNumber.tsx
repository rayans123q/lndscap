import { useEffect, useRef, useState } from 'react';

interface AnimatedNumberProps {
  target: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
  threshold?: number;
}

export function AnimatedNumber({
  target,
  decimals = 0,
  prefix = '',
  suffix = '',
  duration = 1250,
  className = '',
  threshold = 0.25,
}: AnimatedNumberProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const [displayValue, setDisplayValue] = useState<string>(
    () => `${prefix}${(0).toFixed(decimals)}${suffix}`
  );
  const [isTicking, setIsTicking] = useState<boolean>(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      setDisplayValue(`${prefix}${target.toFixed(decimals)}${suffix}`);
      setIsTicking(false);
      return;
    }

    let rafId = 0;
    let hasPlayed = false;

    const startCount = () => {
      if (hasPlayed) return;
      hasPlayed = true;
      setIsTicking(true);
      const start = performance.now();

      const step = (now: number) => {
        const raw = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - raw, 3);
        const current = eased * target;
        setDisplayValue(`${prefix}${current.toFixed(decimals)}${suffix}`);

        if (raw < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          setDisplayValue(`${prefix}${target.toFixed(decimals)}${suffix}`);
          setIsTicking(false);
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    const el = spanRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          startCount();
        }
      },
      { threshold }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(rafId);
    };
  }, [target, decimals, prefix, suffix, duration, threshold]);

  return (
    <span
      ref={spanRef}
      className={`${className}${isTicking ? ' is-ticking' : ''}`.trim()}
    >
      {displayValue}
    </span>
  );
}
