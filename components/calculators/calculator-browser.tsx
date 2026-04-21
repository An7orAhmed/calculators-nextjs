"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { RippleButton } from "@/components/ui/ripple-button";
import { cn } from "@/lib/cn";
import { allCategoryOptions, calculatorCatalog, calculatorMap, trendingCalculators } from "@/lib/calculators/catalog";

interface CalculatorBrowserProps {
  initialQuery?: string;
}

const FAVORITES_KEY = "ecalc-favorites";
const RECENT_TOOLS_KEY = "ecalc-recent-tools";

export function CalculatorBrowser({ initialQuery = "" }: CalculatorBrowserProps) {
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [search, setSearch] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState("all");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recentTools, setRecentTools] = useState<string[]>([]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const favoriteRaw = window.localStorage.getItem(FAVORITES_KEY);
      const recentRaw = window.localStorage.getItem(RECENT_TOOLS_KEY);

      if (favoriteRaw) {
        try {
          setFavorites(JSON.parse(favoriteRaw) as string[]);
        } catch {
          setFavorites([]);
        }
      }

      if (recentRaw) {
        try {
          setRecentTools(JSON.parse(recentRaw) as string[]);
        } catch {
          setRecentTools([]);
        }
      }
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    const onFocusSearch = () => searchInputRef.current?.focus();
    window.addEventListener("ecalc-focus-search", onFocusSearch);
    return () => window.removeEventListener("ecalc-focus-search", onFocusSearch);
  }, []);

  const filteredCalculators = useMemo(() => {
    return calculatorCatalog.filter((calculator) => {
      const categoryMatch = activeCategory === "all" || calculator.categoryId === activeCategory;
      const query = search.trim().toLowerCase();
      const queryMatch =
        query.length === 0 ||
        `${calculator.name} ${calculator.summary} ${calculator.categoryLabel}`
          .toLowerCase()
          .includes(query);

      return categoryMatch && queryMatch;
    });
  }, [activeCategory, search]);

  const favoriteCalculators = useMemo(
    () => favorites.map((slug) => calculatorMap[slug]).filter(Boolean),
    [favorites]
  );

  const recentCalculators = useMemo(
    () => recentTools.map((slug) => calculatorMap[slug]).filter(Boolean).slice(0, 8),
    [recentTools]
  );

  const toggleFavorite = (slug: string) => {
    setFavorites((current) => {
      const next = current.includes(slug)
        ? current.filter((item) => item !== slug)
        : [slug, ...current].slice(0, 30);
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      return next;
    });
  };

  return (
    <div className="space-y-8 pb-8">
      <section className="glass-panel rounded-3xl p-6 md:p-8">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-[var(--accent-ink)]">Calculator Hub</p>
        <h1 className="mt-2 text-3xl font-black text-(--text-strong) md:text-5xl">
          Search, filter, and favorite electronics calculators.
        </h1>

        <div className="mt-6 grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px_auto]">
          <input
            ref={searchInputRef}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search calculators"
            className="w-full rounded-2xl border border-white/30 bg-white/75 px-4 py-3 text-sm text-[var(--text-strong)] shadow-inner outline-none ring-[var(--accent-soft)] transition focus:ring-2 dark:border-white/10 dark:bg-zinc-900/65"
          />
          <select
            value={activeCategory}
            onChange={(event) => setActiveCategory(event.target.value)}
            className="rounded-2xl border border-white/30 bg-white/75 px-3 py-3 text-sm text-[var(--text-strong)] outline-none ring-[var(--accent-soft)] transition focus:ring-2 dark:border-white/10 dark:bg-zinc-900/65"
          >
            {allCategoryOptions.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>
          <RippleButton
            type="button"
            onClick={() => {
              setSearch("");
              setActiveCategory("all");
            }}
            className="border border-white/30 bg-white/70 text-[var(--text-soft)] hover:text-[var(--text-strong)] dark:border-white/10 dark:bg-zinc-900/70"
          >
            Reset
          </RippleButton>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <article className="glass-panel rounded-3xl p-5">
          <h2 className="text-sm font-black uppercase tracking-[0.14em] text-[var(--accent-ink)]">Trending</h2>
          <div className="mt-3 space-y-2">
            {trendingCalculators.slice(0, 6).map((calculator) => (
              <Link
                key={calculator.slug}
                href={`/calculators/${calculator.slug}`}
                className="flex items-center justify-between rounded-2xl border border-white/20 bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text-soft)] transition-colors hover:text-[var(--text-strong)]"
              >
                <span>{calculator.name}</span>
                <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] text-[var(--accent-ink)]">
                  Hot
                </span>
              </Link>
            ))}
          </div>
        </article>

        <article className="glass-panel rounded-3xl p-5">
          <h2 className="text-sm font-black uppercase tracking-[0.14em] text-[var(--accent-ink)]">Favorites</h2>
          {favoriteCalculators.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--text-soft)]">Star calculators to pin them here.</p>
          ) : (
            <div className="mt-3 space-y-2">
              {favoriteCalculators.slice(0, 6).map((calculator) => (
                <Link
                  key={calculator.slug}
                  href={`/calculators/${calculator.slug}`}
                  className="flex items-center justify-between rounded-2xl border border-white/20 bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text-soft)] transition-colors hover:text-[var(--text-strong)]"
                >
                  <span>{calculator.name}</span>
                  <span aria-hidden>★</span>
                </Link>
              ))}
            </div>
          )}
        </article>

        <article className="glass-panel rounded-3xl p-5">
          <h2 className="text-sm font-black uppercase tracking-[0.14em] text-[var(--accent-ink)]">Recently Used</h2>
          {recentCalculators.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--text-soft)]">Recent tools appear here after first use.</p>
          ) : (
            <div className="mt-3 space-y-2">
              {recentCalculators.map((calculator) => (
                <Link
                  key={calculator.slug}
                  href={`/calculators/${calculator.slug}`}
                  className="flex items-center justify-between rounded-2xl border border-white/20 bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text-soft)] transition-colors hover:text-[var(--text-strong)]"
                >
                  <span>{calculator.name}</span>
                  <span className="text-[10px] uppercase tracking-[0.1em] text-[var(--text-muted)]">Recent</span>
                </Link>
              ))}
            </div>
          )}
        </article>
      </section>

      <section>
        <p className="mb-4 text-sm font-semibold text-[var(--text-soft)]">
          Showing {filteredCalculators.length} calculators
        </p>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredCalculators.map((calculator) => {
            const isFavorite = favorites.includes(calculator.slug);
            const calculatorHref = `/calculators/${calculator.slug}`;

            return (
              <article
                key={calculator.slug}
                role="link"
                tabIndex={0}
                aria-label={`Open ${calculator.name}`}
                onClick={() => router.push(calculatorHref)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    router.push(calculatorHref);
                  }
                }}
                className="shine-card cursor-pointer rounded-3xl border border-white/25 bg-[var(--surface)] p-5 shadow-md outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-soft)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[var(--accent-ink)]">
                    {calculator.categoryLabel}
                  </p>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        toggleFavorite(calculator.slug);
                      }}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-xs font-semibold",
                        isFavorite
                          ? "border-amber-400/60 bg-amber-300/25 text-amber-700 dark:text-amber-300"
                          : "border-white/25 text-[var(--text-soft)]"
                      )}
                      title="Add to favorites"
                    >
                      ★
                    </button>
                  </div>
                </div>

                <h3 className="mt-2 text-xl font-black text-[var(--text-strong)]">{calculator.name}</h3>
                <p className="mt-2 text-sm text-[var(--text-soft)]">{calculator.summary}</p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {calculator.isInteractive ? (
                    <span className="rounded-full bg-emerald-400/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                      Interactive
                    </span>
                  ) : (
                    <span className="rounded-full bg-zinc-400/20 px-2.5 py-1 text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                      Formula
                    </span>
                  )}
                  {calculator.isTrending ? (
                    <span className="rounded-full bg-cyan-400/20 px-2.5 py-1 text-[11px] font-semibold text-cyan-700 dark:text-cyan-300">
                      Trending
                    </span>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
