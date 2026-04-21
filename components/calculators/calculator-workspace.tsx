"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { CalculatorDiagram } from "@/components/calculators/calculator-diagram";
import { RippleButton } from "@/components/ui/ripple-button";
import { getCalculatorBySlug, calculatorCatalog } from "@/lib/calculators/catalog";
import { getDefinition } from "@/lib/calculators/definitions";
import type { CalculationOutput } from "@/lib/calculators/types";

interface CalculatorWorkspaceProps {
  slug: string;
}

const RECENT_TOOLS_KEY = "ecalc-recent-tools";
const RECENT_RESULTS_KEY = "ecalc-recent-calculations";

const toResultText = (
  title: string,
  values: Record<string, string>,
  output: CalculationOutput
): string => {
  const inputLines = Object.entries(values)
    .filter(([, value]) => value.trim().length > 0)
    .map(([key, value]) => `- ${key}: ${value}`)
    .join("\n");

  const primaryLine = output.primary
    ? `${output.primary.label}: ${output.primary.value}${output.primary.unit ? ` ${output.primary.unit}` : ""}`
    : "No primary result.";

  const secondaryLines = output.secondary
    .map((item) => `- ${item.label}: ${item.value}${item.unit ? ` ${item.unit}` : ""}`)
    .join("\n");

  return `${title}\n\nInputs:\n${inputLines}\n\nResult:\n${primaryLine}\n\nAdditional:\n${secondaryLines}`;
};

export function CalculatorWorkspace({ slug }: CalculatorWorkspaceProps) {
  const calculator = getCalculatorBySlug(slug);
  const definition = getDefinition(slug);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchInitialized = useRef(false);

  const [values, setValues] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const raw = window.localStorage.getItem(RECENT_TOOLS_KEY);
    const recent = raw ? (JSON.parse(raw) as string[]) : [];
    const next = [slug, ...recent.filter((item) => item !== slug)].slice(0, 12);
    window.localStorage.setItem(RECENT_TOOLS_KEY, JSON.stringify(next));
  }, [slug]);

  useEffect(() => {
    if (!definition || searchInitialized.current) {
      return;
    }

    const initialValues = Object.fromEntries(
      definition.inputs.map((input) => [input.id, searchParams.get(input.id) ?? ""])
    );

    setValues(initialValues);
    searchInitialized.current = true;
  }, [definition, searchParams]);

  useEffect(() => {
    if (!definition) {
      return;
    }

    const params = new URLSearchParams();
    Object.entries(values).forEach(([key, value]) => {
      if (value.trim().length > 0) {
        params.set(key, value);
      }
    });

    const query = params.toString();
    const nextUrl = query.length > 0 ? `${pathname}?${query}` : pathname;
    window.history.replaceState(null, "", nextUrl);
  }, [definition, pathname, values]);

  const output = useMemo(() => {
    if (!definition) {
      return null;
    }

    return definition.compute(values);
  }, [definition, values]);

  useEffect(() => {
    if (!definition || !output || output.status !== "ok") {
      return;
    }

    const timeout = window.setTimeout(() => {
      const raw = window.localStorage.getItem(RECENT_RESULTS_KEY);
      const recentResults = raw ? (JSON.parse(raw) as Array<Record<string, unknown>>) : [];
      const entry = {
        slug,
        name: definition.title,
        inputs: values,
        primary: output.primary,
        savedAt: new Date().toISOString(),
      };

      const next = [entry, ...recentResults.filter((item) => item.slug !== slug)].slice(0, 20);
      window.localStorage.setItem(RECENT_RESULTS_KEY, JSON.stringify(next));
    }, 600);

    return () => window.clearTimeout(timeout);
  }, [definition, output, slug, values]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 1800);
  };

  const onCopyResult = async () => {
    if (!definition || !output || output.status !== "ok") {
      return;
    }

    await navigator.clipboard.writeText(toResultText(definition.title, values, output));
    showToast("Result copied");
  };

  const onShare = async () => {
    const url = window.location.href;
    const title = definition?.title ?? calculator?.name ?? "Calculate Pro";
    const text =
      definition && output?.status === "ok"
        ? toResultText(definition.title, values, output)
        : `${title}\n\n${calculator?.summary ?? "Open this calculator to run your values."}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text,
          url,
        });
        showToast("Result shared");
        return;
      } catch (shareError) {
        if (shareError instanceof DOMException && shareError.name === "AbortError") {
          return;
        }
      }
    }

    await navigator.clipboard.writeText(`${text}\n\n${url}`);
    showToast("Share details copied");
  };

  if (!calculator) {
    return (
      <section className="glass-panel rounded-3xl p-8">
        <h1 className="text-3xl font-black text-[var(--text-strong)]">Calculator not found</h1>
        <p className="mt-3 text-sm text-[var(--text-soft)]">
          This tool does not exist in the catalog. Browse available calculators below.
        </p>
        <Link href="/calculators" className="mt-5 inline-flex text-sm font-semibold text-[var(--accent-ink)]">
          Browse all calculators
        </Link>
      </section>
    );
  }

  if (!definition) {
    const related = calculatorCatalog
      .filter((item) => item.categoryId === calculator.categoryId && item.slug !== calculator.slug)
      .slice(0, 6);

    return (
      <section className="space-y-6">
        <div className="glass-panel rounded-3xl p-8">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[var(--accent-ink)]">
            Formula Page
          </p>
          <h1 className="mt-2 text-3xl font-black text-[var(--text-strong)] md:text-4xl">{calculator.name}</h1>
          <p className="mt-3 max-w-2xl text-sm text-[var(--text-soft)]">{calculator.summary}</p>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <article className="rounded-2xl border border-white/20 bg-[var(--surface)] p-4">
              <h2 className="text-sm font-black uppercase tracking-[0.14em] text-[var(--accent-ink)]">
                Status
              </h2>
              <p className="mt-2 text-sm text-[var(--text-soft)]">
                This calculator is listed and indexed. Interactive form logic is queued for an upcoming
                release.
              </p>
            </article>
            <article className="rounded-2xl border border-white/20 bg-[var(--surface)] p-4">
              <h2 className="text-sm font-black uppercase tracking-[0.14em] text-[var(--accent-ink)]">
                Need It First?
              </h2>
              <p className="mt-2 text-sm text-[var(--text-soft)]">
                Submit your use-case so this tool can be prioritized in the next implementation sprint.
              </p>
              <Link href="/request" className="mt-3 inline-flex text-sm font-semibold text-[var(--accent-ink)]">
                Request this calculator
              </Link>
            </article>
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-6">
          <h2 className="text-xl font-black text-[var(--text-strong)]">Related tools</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/calculators/${item.slug}`}
                className="rounded-2xl border border-white/20 bg-[var(--surface)] px-4 py-3 text-sm font-semibold text-[var(--text-soft)] transition-transform hover:-translate-y-0.5 hover:text-[var(--text-strong)]"
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="glass-panel rounded-3xl p-6 md:p-8">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-[var(--accent-ink)]">
          Interactive Calculator
        </p>
        <h1 className="mt-2 text-3xl font-black text-[var(--text-strong)] md:text-4xl">{definition.title}</h1>
        <p className="mt-3 text-sm text-[var(--text-soft)]">{definition.summary}</p>

        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <article className="rounded-2xl border border-white/20 bg-[var(--surface)] p-5">
            <h2 className="text-sm font-black uppercase tracking-[0.16em] text-[var(--accent-ink)]">
              Inputs
            </h2>
            <div className="mt-4 grid gap-3">
              {definition.inputs.map((input) => (
                <label key={input.id} className="space-y-1">
                  <span className="text-xs font-semibold text-[var(--text-soft)]">
                    {input.label}
                    {input.unit ? ` (${input.unit})` : ""}
                  </span>
                  <input
                    type={input.inputType ?? "number"}
                    value={values[input.id] ?? ""}
                    onChange={(event) =>
                      setValues((current) => ({
                        ...current,
                        [input.id]: event.target.value,
                      }))
                    }
                    min={input.min}
                    max={input.max}
                    step={input.step}
                    placeholder={input.placeholder}
                    className="w-full rounded-xl border border-white/30 bg-white/75 px-3 py-2 text-sm text-[var(--text-strong)] shadow-inner outline-none ring-[var(--accent-soft)] transition focus:ring-2 dark:border-white/10 dark:bg-zinc-900/65"
                  />
                  {input.hint ? <p className="text-[11px] text-[var(--text-muted)]">{input.hint}</p> : null}
                </label>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <RippleButton
                type="button"
                onClick={onCopyResult}
                className="border border-white/30 bg-white/70 text-[var(--text-soft)] hover:text-[var(--text-strong)] dark:border-white/10 dark:bg-zinc-900/70"
              >
                Copy Result
              </RippleButton>
              <RippleButton
                type="button"
                onClick={onShare}
                className="border border-white/30 bg-white/70 text-[var(--text-soft)] hover:text-[var(--text-strong)] dark:border-white/10 dark:bg-zinc-900/70"
              >
                Share Result
              </RippleButton>
            </div>
          </article>

          <article className="rounded-2xl border border-white/20 bg-[var(--surface)] p-5">
            <h2 className="text-sm font-black uppercase tracking-[0.16em] text-[var(--accent-ink)]">
              Diagram / Flow
            </h2>
            <div className="mt-3 rounded-2xl border border-white/20 bg-white/35 p-3 dark:bg-zinc-900/45">
              <CalculatorDiagram diagramId={output?.diagramId ?? definition.diagramId} />
            </div>
            <p className="mt-3 text-xs text-[var(--text-muted)]">
              Interactive diagram helps visualize signal flow and formula dependency.
            </p>
          </article>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <article className="glass-panel rounded-3xl p-6">
            <h2 className="text-sm font-black uppercase tracking-[0.16em] text-[var(--accent-ink)]">
              Live Result
            </h2>

            {output?.status === "idle" ? (
              <p className="mt-3 text-sm text-[var(--text-soft)]">Enter values to generate live results.</p>
            ) : null}

            {output?.status === "error" ? (
              <div className="mt-3 rounded-2xl border border-rose-400/40 bg-rose-500/10 px-4 py-3">
                <p className="text-sm font-bold text-rose-600 dark:text-rose-300">Input validation error</p>
                <ul className="mt-2 space-y-1 text-xs text-rose-700 dark:text-rose-200">
                  {output.errors.map((item) => (
                    <li key={item}>- {item}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {output?.status === "ok" ? (
              <>
                <div className="mt-3 rounded-2xl border border-white/20 bg-[var(--surface)] p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent-ink)]">
                    Primary
                  </p>
                  <p className="mt-2 text-2xl font-black text-[var(--text-strong)]">
                    {output.primary?.value}
                    {output.primary?.unit ? ` ${output.primary.unit}` : ""}
                  </p>
                  <p className="text-sm text-[var(--text-soft)]">{output.primary?.label}</p>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {output.secondary.map((item) => (
                    <div key={item.label} className="rounded-2xl border border-white/20 bg-[var(--surface)] p-3">
                      <p className="text-xs text-[var(--text-muted)]">{item.label}</p>
                      <p className="mt-1 text-sm font-bold text-[var(--text-strong)]">
                        {item.value}
                        {item.unit ? ` ${item.unit}` : ""}
                      </p>
                    </div>
                  ))}
                </div>

                {output.conversions.length > 0 ? (
                  <div className="mt-4 rounded-2xl border border-white/20 bg-[var(--surface)] p-3">
                    <p className="text-xs font-black uppercase tracking-[0.12em] text-[var(--accent-ink)]">
                      Unit conversions
                    </p>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {output.conversions.map((item) => (
                        <p key={`${item.label}-${item.unit}`} className="text-xs text-[var(--text-soft)]">
                          {item.label}: <strong className="text-[var(--text-strong)]">{item.value}</strong>
                          {item.unit ? ` ${item.unit}` : ""}
                        </p>
                      ))}
                    </div>
                  </div>
                ) : null}
              </>
            ) : null}
          </article>

          <article className="glass-panel rounded-3xl p-6">
            <h2 className="text-sm font-black uppercase tracking-[0.16em] text-[var(--accent-ink)]">
              Formula
            </h2>
            <p className="mt-3 rounded-2xl border border-white/20 bg-[var(--surface)] px-4 py-3 font-mono text-sm text-[var(--text-strong)]">
              {definition.formulaLatex}
            </p>
          </article>
        </div>

        <div className="space-y-6">
          <article className="glass-panel rounded-3xl p-6">
            <h2 className="text-sm font-black uppercase tracking-[0.16em] text-[var(--accent-ink)]">
              Step by step
            </h2>
            <ol className="mt-3 space-y-2 text-sm text-[var(--text-soft)]">
              {(output?.steps ?? []).map((step) => (
                <li key={step} className="rounded-2xl border border-white/20 bg-[var(--surface)] px-3 py-2">
                  {step}
                </li>
              ))}
            </ol>
            {output?.notes.length ? (
              <div className="mt-4 rounded-2xl border border-white/20 bg-[var(--surface)] p-3">
                <p className="text-xs font-black uppercase tracking-[0.12em] text-[var(--accent-ink)]">Notes</p>
                <ul className="mt-2 space-y-1 text-xs text-[var(--text-soft)]">
                  {output.notes.map((note) => (
                    <li key={note}>- {note}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </article>

          <article className="glass-panel rounded-3xl p-6">
            <h2 className="text-sm font-black uppercase tracking-[0.16em] text-[var(--accent-ink)]">
              Need another tool?
            </h2>
            <p className="mt-3 text-sm text-[var(--text-soft)]">
              Request a custom calculator and include your design constraints, target circuit, and output
              requirements.
            </p>
            <Link href="/request" className="mt-4 inline-flex text-sm font-semibold text-[var(--accent-ink)]">
              Request Calculator
            </Link>
          </article>
        </div>
      </div>

      {toast ? (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-white/20 bg-[var(--surface-strong)] px-4 py-2 text-xs font-semibold text-[var(--text-strong)] shadow-xl">
          {toast}
        </div>
      ) : null}
    </section>
  );
}
