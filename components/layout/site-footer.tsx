import Link from "next/link";

import { calculatorCount, categoryCount, interactiveCalculatorCount } from "@/lib/calculators/catalog";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-white/20 bg-[var(--surface-glass)] px-4 py-10 dark:border-white/10 md:px-8">
      <div className="mx-auto grid w-full max-w-7xl gap-8 md:grid-cols-3">
        <div className="space-y-3">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--accent-ink)]">
            Calculate Pro
          </p>
          <p className="max-w-sm text-sm text-[var(--text-soft)]">
            A professional electronics calculator platform for engineers, makers, students, and field
            technicians.
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Built with Next.js, Tailwind CSS, and production-ready App Router patterns.
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-bold text-[var(--text-strong)]">Platform Snapshot</h3>
          <ul className="space-y-2 text-sm text-[var(--text-soft)]">
            <li>{calculatorCount} listed calculators</li>
            <li>{interactiveCalculatorCount} live interactive calculators</li>
            <li>{categoryCount} core engineering domains</li>
            <li>Fast response and mobile-first experience</li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-bold text-[var(--text-strong)]">Quick Links</h3>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/calculators"
              className="rounded-full border border-white/30 px-3 py-1.5 text-xs font-semibold text-[var(--text-soft)] transition-colors hover:text-[var(--text-strong)] dark:border-white/10"
            >
              Browse Calculators
            </Link>
            <Link
              href="/request"
              className="rounded-full border border-white/30 px-3 py-1.5 text-xs font-semibold text-[var(--text-soft)] transition-colors hover:text-[var(--text-strong)] dark:border-white/10"
            >
              Request a Tool
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-8 w-full max-w-7xl border-t border-white/20 pt-5 text-xs text-[var(--text-muted)] dark:border-white/10">
        © {new Date().getFullYear()} Calculate Pro. Precision tools for practical electronics developed by <a href="https://antor.pro.bd" className="text-[var(--accent-soft)] hover:underline" target="_blank" rel="noopener noreferrer">Antor Ahmed</a>.
      </div>
    </footer>
  );
}
