import Link from "next/link";

export default function OfflinePage() {
  return (
    <section className="mx-auto max-w-xl">
      <div className="glass-panel rounded-3xl p-8 text-center">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-[var(--accent-ink)]">Offline Mode</p>
        <h1 className="mt-3 text-3xl font-black text-[var(--text-strong)]">You are currently offline.</h1>
        <p className="mt-3 text-sm text-[var(--text-soft)]">
          Cached pages are still available. Reconnect to fetch fresh calculator data and submit requests.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-2xl border border-[var(--accent-strong)] bg-[var(--accent-strong)] px-4 py-2 text-sm font-semibold text-white"
        >
          Back to home
        </Link>
      </div>
    </section>
  );
}
