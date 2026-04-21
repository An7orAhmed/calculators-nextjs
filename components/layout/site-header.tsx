"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { useLanguage } from "@/components/providers/language-provider";
import { InstallPwaButton } from "@/components/pwa/install-pwa-button";
import { LanguageToggle } from "@/components/theme/language-toggle";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/cn";

const navItems = [
  { href: "/", id: "home" },
  { href: "/calculators", id: "calculators" },
  { href: "/request", id: "request" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { labels } = useLanguage();

  return (
    <header className="sticky top-0 z-40 border-b border-white/20 bg-(--surface-glass) backdrop-blur-xl dark:border-white/10">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-8">
        <div className="flex items-center gap-3">
          <Link href="/" className="group inline-flex items-center gap-2 rounded-full px-2 py-1">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent-strong)] text-sm font-black text-white shadow-lg shadow-cyan-700/30">
              CP
            </span>
            <span className="text-sm font-black uppercase tracking-[0.18em] text-[var(--text-strong)]">
              Calculate Pro
            </span>
          </Link>
        </div>

        <nav className="hidden items-center gap-1 rounded-full border border-white/25 bg-white/55 p-1.5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/50 md:flex">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const label = labels[item.id as keyof typeof labels];
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition-colors",
                  isActive
                    ? "bg-[var(--accent-strong)] text-white"
                    : "text-[var(--text-soft)] hover:bg-white/70 hover:text-[var(--text-strong)] dark:hover:bg-zinc-800/70"
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <InstallPwaButton />
          <LanguageToggle />
          <ThemeToggle />
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("ecalc-open-shortcuts"))}
            className="rounded-full border border-white/30 bg-white/65 px-3 py-2 text-xs font-semibold text-[var(--text-soft)] shadow-sm backdrop-blur-xl transition-colors hover:text-[var(--text-strong)] dark:border-white/10 dark:bg-zinc-900/65"
          >
            ?
          </button>
        </div>

        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/70 text-sm font-black text-[var(--text-strong)] shadow-sm backdrop-blur-xl md:hidden"
          aria-expanded={open}
          aria-label="Toggle navigation"
        >
          {open ? "X" : "="}
        </button>
      </div>

      {open ? (
        <div className="space-y-3 border-t border-white/20 bg-[var(--surface-glass)] px-4 py-4 md:hidden">
          <nav className="grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
              const label = labels[item.id as keyof typeof labels];
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "rounded-2xl border px-3 py-2 text-center text-xs font-semibold",
                    isActive
                      ? "border-[var(--accent-strong)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                      : "border-white/25 bg-white/65 text-[var(--text-soft)]"
                  )}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
          <div className="flex flex-wrap items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
            <button
              type="button"
              onClick={() => {
                window.dispatchEvent(new Event("ecalc-open-shortcuts"));
                setOpen(false);
              }}
              className="rounded-full border border-white/30 bg-white/70 px-3 py-1.5 text-xs font-semibold text-[var(--text-soft)]"
            >
              Shortcuts
            </button>
          </div>
        </div>
      ) : null}
    </header>
  );
}
