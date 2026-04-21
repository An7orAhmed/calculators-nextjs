"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/cn";

interface FeatureSlide {
  title: string;
  description: string;
}

interface FeatureCarouselProps {
  slides: FeatureSlide[];
}

export function FeatureCarousel({ slides }: FeatureCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (isPaused) {
      return;
    }

    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, 4200);

    return () => window.clearInterval(interval);
  }, [isPaused, slides.length]);

  const goToIndex = (index: number) => {
    if (index < 0) {
      setActiveIndex(slides.length - 1);
      return;
    }

    if (index >= slides.length) {
      setActiveIndex(0);
      return;
    }

    setActiveIndex(index);
  };

  return (
    <div
      className="glass-panel relative overflow-hidden rounded-3xl p-6 md:p-8"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        const endX = event.changedTouches[0]?.clientX;
        if (touchStartX.current === null || endX === undefined) {
          return;
        }

        const delta = endX - touchStartX.current;
        if (Math.abs(delta) < 35) {
          return;
        }

        if (delta > 0) {
          goToIndex(activeIndex - 1);
        } else {
          goToIndex(activeIndex + 1);
        }
      }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(56,189,248,0.22),transparent_45%)]" />
      <div className="relative min-h-40">
        {slides.map((slide, index) => (
          <article
            key={slide.title}
            className={cn(
              "absolute inset-0 flex flex-col justify-center transition-all duration-500",
              index === activeIndex
                ? "translate-y-0 opacity-100"
                : "pointer-events-none translate-y-3 opacity-0"
            )}
            aria-hidden={index !== activeIndex}
          >
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent-ink)]">
              Platform Highlight
            </p>
            <h3 className="max-w-2xl text-2xl font-black leading-tight text-[var(--text-strong)] md:text-3xl">
              {slide.title}
            </h3>
            <p className="mt-3 max-w-2xl text-sm text-[var(--text-soft)] md:text-base">
              {slide.description}
            </p>
          </article>
        ))}
      </div>

      <div className="relative mt-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide.title}
              type="button"
              onClick={() => goToIndex(index)}
              className={cn(
                "h-2.5 rounded-full transition-all duration-300",
                index === activeIndex
                  ? "w-8 bg-[var(--accent-strong)]"
                  : "w-2.5 bg-black/20 hover:bg-black/35 dark:bg-white/20 dark:hover:bg-white/35"
              )}
              aria-label={`Go to ${slide.title}`}
              aria-current={index === activeIndex}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => goToIndex(activeIndex - 1)}
            className="rounded-full border border-white/20 bg-white/70 px-3 py-1.5 text-sm font-semibold text-[var(--text-soft)] transition-colors hover:text-[var(--text-strong)] dark:bg-zinc-900/70"
            aria-label="Previous slide"
          >
            {"<"}
          </button>
          <button
            type="button"
            onClick={() => goToIndex(activeIndex + 1)}
            className="rounded-full border border-white/20 bg-white/70 px-3 py-1.5 text-sm font-semibold text-[var(--text-soft)] transition-colors hover:text-[var(--text-strong)] dark:bg-zinc-900/70"
            aria-label="Next slide"
          >
            {">"}
          </button>
        </div>
      </div>
    </div>
  );
}
