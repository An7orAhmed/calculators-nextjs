"use client";

import { useEffect, useMemo, useRef, useState } from "react";

interface AnimatedCounterProps {
  value: number;
  suffix?: string;
}

export function AnimatedCounter({ value, suffix = "" }: AnimatedCounterProps) {
  const ref = useRef<HTMLParagraphElement | null>(null);
  const [displayValue, setDisplayValue] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!ref.current) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) {
      return;
    }

    let frame = 0;
    const durationMs = 1300;
    const totalFrames = 60;
    const increment = value / totalFrames;

    const interval = window.setInterval(() => {
      frame += 1;
      if (frame >= totalFrames) {
        setDisplayValue(value);
        window.clearInterval(interval);
        return;
      }

      setDisplayValue(Math.floor(increment * frame));
    }, durationMs / totalFrames);

    return () => window.clearInterval(interval);
  }, [started, value]);

  const formatted = useMemo(
    () =>
      new Intl.NumberFormat("en-US", {
        maximumFractionDigits: 0,
      }).format(displayValue),
    [displayValue]
  );

  return (
    <p ref={ref} className="text-3xl font-black text-[var(--text-strong)] md:text-4xl">
      {formatted}
      {suffix}
    </p>
  );
}
