import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-xl">
      <div className="glass-panel rounded-3xl p-8 text-center">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-(--accent-ink)">404</p>
        <h1 className="mt-3 text-3xl font-black text-(--text-strong)">Page not found</h1>
        <p className="mt-3 text-sm text-(--text-soft)">
          The page you requested is unavailable. Browse calculators or return to the homepage.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/"
            className="rounded-2xl border border-(--accent-strong) bg-(--accent-strong) px-4 py-2 text-sm font-semibold text-white"
          >
            Home
          </Link>
          <Link
            href="/calculators"
            className="rounded-2xl border border-white/25 bg-(--surface) px-4 py-2 text-sm font-semibold text-(--text-soft)"
          >
            Calculators
          </Link>
        </div>
      </div>
    </section>
  );
}
