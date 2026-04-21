"use client";

import { useEffect, useState } from "react";

import { useTheme } from "@/components/providers/theme-provider";
import { RippleButton } from "@/components/ui/ripple-button";

const isTypingContext = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable;
};

export function KeyboardShortcuts() {
  const { cycleTheme } = useTheme();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onOpenRequest = () => setOpen(true);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }

      if (isTypingContext(event.target)) {
        return;
      }

      if (event.key === "?" || (event.shiftKey && event.key === "/")) {
        event.preventDefault();
        setOpen((current) => !current);
        return;
      }

      if (!event.shiftKey && event.key === "/") {
        event.preventDefault();
        window.dispatchEvent(new CustomEvent("ecalc-focus-search"));
        return;
      }

      if (event.key.toLowerCase() === "t") {
        event.preventDefault();
        cycleTheme();
      }
    };

    window.addEventListener("ecalc-open-shortcuts", onOpenRequest);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("ecalc-open-shortcuts", onOpenRequest);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [cycleTheme]);

  return (
    <>
      <div className="fixed bottom-4 right-4 z-40">
        <RippleButton
          type="button"
          onClick={() => setOpen((current) => !current)}
          className="border border-white/35 bg-white/80 text-zinc-900 shadow-xl backdrop-blur-xl hover:bg-white dark:border-white/10 dark:bg-zinc-900/85 dark:text-zinc-100"
        >
          Shortcuts ?
        </RippleButton>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[var(--surface-strong)] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-[var(--text-strong)]">Keyboard Shortcuts</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-[var(--text-soft)]"
              >
                Esc
              </button>
            </div>

            <ul className="space-y-2 text-sm text-[var(--text-soft)]">
              <li className="flex items-center justify-between rounded-xl bg-[var(--surface)] px-3 py-2">
                <span>Open quick search</span>
                <kbd className="rounded bg-black/10 px-2 py-1 text-xs dark:bg-white/10">/</kbd>
              </li>
              <li className="flex items-center justify-between rounded-xl bg-[var(--surface)] px-3 py-2">
                <span>Cycle theme</span>
                <kbd className="rounded bg-black/10 px-2 py-1 text-xs dark:bg-white/10">T</kbd>
              </li>
              <li className="flex items-center justify-between rounded-xl bg-[var(--surface)] px-3 py-2">
                <span>Open this panel</span>
                <kbd className="rounded bg-black/10 px-2 py-1 text-xs dark:bg-white/10">?</kbd>
              </li>
              <li className="flex items-center justify-between rounded-xl bg-[var(--surface)] px-3 py-2">
                <span>Close overlays</span>
                <kbd className="rounded bg-black/10 px-2 py-1 text-xs dark:bg-white/10">Esc</kbd>
              </li>
            </ul>
          </div>
        </div>
      ) : null}
    </>
  );
}
