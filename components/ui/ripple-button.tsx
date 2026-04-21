"use client";

import {
  useMemo,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type MouseEvent,
} from "react";

import { cn } from "@/lib/cn";

type Ripple = {
  id: number;
  x: number;
  y: number;
  size: number;
};

type RippleButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  rippleClassName?: string;
};

export function RippleButton({
  className,
  rippleClassName,
  children,
  onClick,
  ...props
}: RippleButtonProps) {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const containerClassName = useMemo(
    () =>
      cn(
        "relative overflow-hidden rounded-2xl border border-transparent px-4 py-2 text-sm font-semibold transition-all duration-300",
        className
      ),
    [className]
  );

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;

    const nextRipple: Ripple = {
      id: Date.now(),
      x,
      y,
      size,
    };

    setRipples((current) => [...current, nextRipple]);
    window.setTimeout(() => {
      setRipples((current) => current.filter((ripple) => ripple.id !== nextRipple.id));
    }, 500);

    onClick?.(event);
  };

  return (
    <button {...props} className={containerClassName} onClick={handleClick}>
      <span className="relative z-10">{children}</span>
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className={cn(
            "pointer-events-none absolute rounded-full bg-white/40 opacity-0 animate-ripple",
            rippleClassName
          )}
          style={
            {
              left: ripple.x,
              top: ripple.y,
              width: ripple.size,
              height: ripple.size,
            } as CSSProperties
          }
        />
      ))}
    </button>
  );
}
