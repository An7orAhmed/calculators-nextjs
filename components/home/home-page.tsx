"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { useLanguage } from "@/components/providers/language-provider";
import { FeatureCarousel } from "@/components/home/feature-carousel";
import { AnimatedCounter } from "@/components/home/animated-counter";
import { Reveal } from "@/components/ui/reveal";
import { RippleButton } from "@/components/ui/ripple-button";
import { calculatorCategories, calculatorMap, featuredCalculators, homepageStats, platformHighlights } from "@/lib/calculators/catalog";
import type { CatalogCalculator } from "@/lib/calculators/types";

const testimonials = [
  {
    quote:
      "The step-by-step explanation is exactly what junior engineers need. It turns raw formulas into practical decisions.",
    name: "Anita R.",
    role: "Hardware Team Lead",
  },
  {
    quote:
      "I use it daily for UART and timer tuning. Faster than spreadsheet workflows and much easier to share with my team.",
    name: "Carlos M.",
    role: "Embedded Systems Engineer",
  },
  {
    quote:
      "The PCB calculators and fuse sizing workflow are excellent for rapid design reviews before layout freeze.",
    name: "Mei T.",
    role: "Power Electronics Consultant",
  },
];

const faqs = [
  {
    question: "Are formulas visible for every calculator?",
    answer:
      "Yes. Every interactive calculator displays the formula, assumptions, and a step-by-step breakdown of the computed result.",
  },
  {
    question: "Can I request a calculator that is not listed yet?",
    answer:
      "Yes. Use the Request Calculator page to submit requirements, target category, and your practical use-case.",
  },
  {
    question: "Does the platform work offline?",
    answer:
      "The app includes a service worker and offline shell support, so key routes remain accessible even with unstable connectivity.",
  },
  {
    question: "Can I save favorite and recent tools?",
    answer:
      "Yes. Favorites and recent tools are stored locally so you can quickly continue your workflow across sessions.",
  },
];

export function HomePage() {
  const router = useRouter();
  const { labels } = useLanguage();
  const [search, setSearch] = useState("");
  const [recentCalculators, setRecentCalculators] = useState<CatalogCalculator[]>([]);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterState, setNewsletterState] = useState<"idle" | "success" | "error">("idle");

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const raw = window.localStorage.getItem("ecalc-recent-tools");
      if (!raw) {
        return;
      }

      try {
        const slugs = JSON.parse(raw) as string[];
        setRecentCalculators(slugs.map((slug) => calculatorMap[slug]).filter(Boolean).slice(0, 5));
      } catch {
        setRecentCalculators([]);
      }
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  const onQuickSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = search.trim();
    if (!normalized) {
      router.push("/calculators");
      return;
    }

    router.push(`/calculators?q=${encodeURIComponent(normalized)}`);
  };

  const onNewsletterSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newsletterEmail)) {
      setNewsletterState("error");
      return;
    }

    window.localStorage.setItem("ecalc-newsletter-email", newsletterEmail);
    setNewsletterState("success");
    setNewsletterEmail("");
    window.setTimeout(() => setNewsletterState("idle"), 2600);
  };

  return (
    <div className="space-y-24 pb-8">
      <section className="relative overflow-hidden rounded-[2rem] border border-white/20 bg-[var(--hero-gradient)] px-6 py-16 shadow-2xl shadow-cyan-900/15 md:px-12 md:py-20">
        <div className="hero-grid absolute inset-0 opacity-50" />
        <div className="hero-orb hero-orb-one" />
        <div className="hero-orb hero-orb-two" />

        <div className="relative z-10">
          <div>
            <p className="mb-3 text-xs font-black uppercase tracking-[0.25em] text-[var(--accent-ink)]">
              Engineering Intelligence Platform
            </p>
            <h1 className="max-w-3xl text-4xl font-black leading-tight text-[var(--text-strong)] md:text-6xl">
              The modern electronics calculator suite for design, validation, and troubleshooting.
            </h1>
            <p className="mt-6 max-w-2xl text-base text-[var(--text-soft)] md:text-lg">
              Build faster with interactive formulas, transparent derivations, reusable results, and
              production-focused workflows across analog, digital, embedded, and power electronics.
            </p>

            <form onSubmit={onQuickSearch} className="mt-8 flex flex-col gap-3 sm:flex-row">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search calculators, e.g. UART baud, RC, fuse"
                className="w-full rounded-2xl border border-white/30 bg-white/75 px-4 py-3 text-sm text-[var(--text-strong)] shadow-inner outline-none ring-[var(--accent-soft)] transition focus:ring-2 dark:border-white/10 dark:bg-zinc-900/65"
                aria-label="Search calculators"
              />
              <RippleButton
                type="submit"
                className="border border-[var(--accent-strong)] bg-[var(--accent-strong)] text-white hover:brightness-110"
              >
                Search
              </RippleButton>
            </form>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/calculators"
                className="glow-button rounded-2xl bg-[var(--accent-strong)] px-5 py-3 text-sm font-bold text-white"
              >
                {labels.explore}
              </Link>
              <Link
                href="/request"
                className="rounded-2xl border border-white/30 bg-white/70 px-5 py-3 text-sm font-bold text-[var(--text-strong)] transition-colors hover:bg-white dark:border-white/15 dark:bg-zinc-900/60"
              >
                {labels.request}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Reveal>
        <FeatureCarousel slides={platformHighlights} />
      </Reveal>

      <Reveal>
        <section>
          <div className="mb-6 flex items-end justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[var(--accent-ink)]">
                Platform Metrics
              </p>
              <h2 className="text-3xl font-black text-[var(--text-strong)] md:text-4xl">
                Trusted by electronics teams worldwide.
              </h2>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {homepageStats.map((stat) => (
              <article
                key={stat.label}
                className="shine-card rounded-3xl border border-white/25 bg-[var(--surface)] p-6 shadow-lg"
              >
                <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                <p className="mt-2 text-sm font-semibold text-[var(--text-soft)]">{stat.label}</p>
              </article>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-3xl font-black text-[var(--text-strong)] md:text-4xl">
              Popular calculators engineers use daily.
            </h2>
            <Link
              href="/calculators"
              className="text-sm font-semibold text-[var(--accent-ink)] transition-opacity hover:opacity-80"
            >
              View all tools
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {featuredCalculators.map((calculator, index) => (
              <Link
                key={calculator.slug}
                href={`/calculators/${calculator.slug}`}
                className="shine-card group rounded-3xl border border-white/25 bg-[var(--surface)] p-5 shadow-lg transition-transform duration-300 hover:-translate-y-1"
              >
                <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[var(--accent-ink)]">
                  Popular #{index + 1}
                </p>
                <h3 className="mt-2 text-lg font-black text-[var(--text-strong)]">{calculator.name}</h3>
                <p className="mt-2 text-sm text-[var(--text-soft)]">{calculator.summary}</p>
                <p className="mt-4 text-xs font-semibold text-[var(--text-muted)]">
                  {calculator.isInteractive ? "Live interactive" : "Formula page"}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section>
          <h2 className="mb-6 text-3xl font-black text-[var(--text-strong)] md:text-4xl">
            Full calculator categories.
          </h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {calculatorCategories.map((category, index) => (
              <article
                key={category.id}
                className="shine-card rounded-3xl border border-white/25 bg-[var(--surface)] p-5 shadow-md"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <p className="text-xs font-black uppercase tracking-[0.15em] text-[var(--accent-ink)]">
                  {category.shortLabel}
                </p>
                <h3 className="mt-2 text-xl font-black text-[var(--text-strong)]">{category.label}</h3>
                <p className="mt-2 text-sm text-[var(--text-soft)]">{category.description}</p>
                <p className="mt-4 text-xs font-semibold text-[var(--text-muted)]">
                  {category.calculators.length} calculators
                </p>
              </article>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="grid gap-4 md:grid-cols-3">
          {[
            {
              title: "Fast and Accurate",
              detail: "Formula-driven outputs with strict input validation and real-time recalculation.",
              icon: "01",
            },
            {
              title: "Built for Teams",
              detail: "Shareable links with calculated outputs and consistent result formatting.",
              icon: "02",
            },
            {
              title: "Scales with You",
              detail: "Modular architecture ready for additional calculators, APIs, and multi-language content.",
              icon: "03",
            },
          ].map((item) => (
            <article
              key={item.title}
              className="shine-card rounded-3xl border border-white/25 bg-[var(--surface)] p-6 shadow-md"
              title={item.title}
            >
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent-muted)] text-sm font-black text-[var(--accent-ink)]">
                {item.icon}
              </div>
              <h3 className="text-xl font-black text-[var(--text-strong)]">{item.title}</h3>
              <p className="mt-2 text-sm text-[var(--text-soft)]">{item.detail}</p>
            </article>
          ))}
        </section>
      </Reveal>

      {recentCalculators.length > 0 ? (
        <Reveal>
          <section>
            <h2 className="mb-4 text-3xl font-black text-[var(--text-strong)]">Recently used tools</h2>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
              {recentCalculators.map((calculator) => (
                <Link
                  key={calculator.slug}
                  href={`/calculators/${calculator.slug}`}
                  className="shine-card rounded-2xl border border-white/25 bg-[var(--surface)] p-4 text-sm font-semibold text-[var(--text-soft)]"
                >
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[var(--accent-ink)]">Recent</p>
                  <p className="mt-1 text-[var(--text-strong)]">{calculator.name}</p>
                </Link>
              ))}
            </div>
          </section>
        </Reveal>
      ) : null}

      <Reveal>
        <section className="grid gap-4 lg:grid-cols-3">
          {testimonials.map((testimonial) => (
            <article
              key={testimonial.name}
              className="shine-card rounded-3xl border border-white/25 bg-[var(--surface)] p-6 shadow-md"
            >
              <p className="text-sm leading-relaxed text-[var(--text-soft)]">
                &quot;{testimonial.quote}&quot;
              </p>
              <p className="mt-4 text-sm font-black text-[var(--text-strong)]">{testimonial.name}</p>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-ink)]">
                {testimonial.role}
              </p>
            </article>
          ))}
        </section>
      </Reveal>

      <Reveal>
        <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
          <div className="space-y-3">
            <h2 className="text-3xl font-black text-[var(--text-strong)]">Frequently asked questions</h2>
            <p className="text-sm text-[var(--text-soft)]">
              Everything needed to start using the platform in production electronics workflows.
            </p>
          </div>
          <div className="space-y-3">
            {faqs.map((item) => (
              <details
                key={item.question}
                className="rounded-2xl border border-white/25 bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text-soft)] open:shadow-sm"
              >
                <summary className="cursor-pointer list-none font-bold text-[var(--text-strong)]">
                  {item.question}
                </summary>
                <p className="mt-2 leading-relaxed">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="rounded-3xl border border-white/25 bg-[var(--surface)] p-6 shadow-lg md:p-8">
          <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--accent-ink)]">
                Newsletter
              </p>
              <h2 className="mt-2 text-3xl font-black text-[var(--text-strong)]">
                Get monthly electronics calculator updates.
              </h2>
              <p className="mt-2 text-sm text-[var(--text-soft)]">
                Receive new calculator releases, practical formula guides, and embedded design notes.
              </p>
            </div>

            <form onSubmit={onNewsletterSubmit} className="flex w-full max-w-md flex-col gap-3 sm:flex-row">
              <input
                type="email"
                value={newsletterEmail}
                onChange={(event) => setNewsletterEmail(event.target.value)}
                placeholder="name@company.com"
                className="w-full rounded-2xl border border-white/30 bg-white/75 px-4 py-3 text-sm text-[var(--text-strong)] shadow-inner outline-none ring-[var(--accent-soft)] transition focus:ring-2 dark:border-white/10 dark:bg-zinc-900/65"
                aria-label="Newsletter email"
              />
              <RippleButton
                type="submit"
                className="border border-[var(--accent-strong)] bg-[var(--accent-strong)] text-white hover:brightness-110"
              >
                Subscribe
              </RippleButton>
            </form>
          </div>

          {newsletterState === "success" ? (
            <p className="mt-3 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
              Subscription saved. Welcome to the Calculate Pro update list.
            </p>
          ) : null}
          {newsletterState === "error" ? (
            <p className="mt-3 text-sm font-semibold text-rose-600 dark:text-rose-400">
              Please enter a valid email address.
            </p>
          ) : null}
        </section>
      </Reveal>
    </div>
  );
}
