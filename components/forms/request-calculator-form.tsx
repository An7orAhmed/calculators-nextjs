"use client";

import { useMemo, useState, type FormEvent } from "react";

import { RippleButton } from "@/components/ui/ripple-button";
import { calculatorCategories } from "@/lib/calculators/catalog";

interface FormDataState {
  fullName: string;
  email: string;
  calculatorName: string;
  category: string;
  purpose: string;
  message: string;
}

const initialState: FormDataState = {
  fullName: "",
  email: "",
  calculatorName: "",
  category: "core-basic",
  purpose: "",
  message: "",
};

export function RequestCalculatorForm() {
  const [formData, setFormData] = useState<FormDataState>(initialState);
  const [errors, setErrors] = useState<Partial<Record<keyof FormDataState, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const categoryOptions = useMemo(
    () => calculatorCategories.map((category) => ({ value: category.id, label: category.label })),
    []
  );

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof FormDataState, string>> = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (formData.fullName.trim().length < 2) {
      nextErrors.fullName = "Please enter your full name.";
    }

    if (!emailRegex.test(formData.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (formData.calculatorName.trim().length < 3) {
      nextErrors.calculatorName = "Please provide the requested calculator name.";
    }

    if (formData.purpose.trim().length < 8) {
      nextErrors.purpose = "Purpose should include practical context.";
    }

    if (formData.message.trim().length < 12) {
      nextErrors.message = "Add more detail so implementation can be prioritized accurately.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) {
      setToast({ type: "error", text: "Please fix validation errors and try again." });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Request failed");
      }

      setFormData(initialState);
      setErrors({});
      setToast({ type: "success", text: "Request submitted successfully." });
      window.setTimeout(() => setToast(null), 3000);
    } catch {
      setToast({
        type: "error",
        text: "Unable to submit right now. Please retry in a moment.",
      });
      window.setTimeout(() => setToast(null), 3000);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <form onSubmit={onSubmit} className="glass-panel rounded-3xl p-6 md:p-8">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-[var(--accent-ink)]">Request Calculator</p>
        <h1 className="mt-2 text-3xl font-black text-[var(--text-strong)] md:text-4xl">
          Tell us which calculator should be built next.
        </h1>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <label className="space-y-1 md:col-span-1">
            <span className="text-xs font-semibold text-[var(--text-soft)]">Full Name</span>
            <input
              value={formData.fullName}
              onChange={(event) => setFormData((current) => ({ ...current, fullName: event.target.value }))}
              className="w-full rounded-xl border border-white/30 bg-white/75 px-3 py-2 text-sm text-[var(--text-strong)] shadow-inner outline-none ring-[var(--accent-soft)] transition focus:ring-2 dark:border-white/10 dark:bg-zinc-900/65"
              placeholder="Jane Doe"
            />
            {errors.fullName ? <p className="text-xs text-rose-600 dark:text-rose-400">{errors.fullName}</p> : null}
          </label>

          <label className="space-y-1 md:col-span-1">
            <span className="text-xs font-semibold text-[var(--text-soft)]">Email</span>
            <input
              type="email"
              value={formData.email}
              onChange={(event) => setFormData((current) => ({ ...current, email: event.target.value }))}
              className="w-full rounded-xl border border-white/30 bg-white/75 px-3 py-2 text-sm text-[var(--text-strong)] shadow-inner outline-none ring-[var(--accent-soft)] transition focus:ring-2 dark:border-white/10 dark:bg-zinc-900/65"
              placeholder="name@company.com"
            />
            {errors.email ? <p className="text-xs text-rose-600 dark:text-rose-400">{errors.email}</p> : null}
          </label>

          <label className="space-y-1 md:col-span-1">
            <span className="text-xs font-semibold text-[var(--text-soft)]">Calculator Name</span>
            <input
              value={formData.calculatorName}
              onChange={(event) =>
                setFormData((current) => ({ ...current, calculatorName: event.target.value }))
              }
              className="w-full rounded-xl border border-white/30 bg-white/75 px-3 py-2 text-sm text-[var(--text-strong)] shadow-inner outline-none ring-[var(--accent-soft)] transition focus:ring-2 dark:border-white/10 dark:bg-zinc-900/65"
              placeholder="Example: LC tank tuning calculator"
            />
            {errors.calculatorName ? (
              <p className="text-xs text-rose-600 dark:text-rose-400">{errors.calculatorName}</p>
            ) : null}
          </label>

          <label className="space-y-1 md:col-span-1">
            <span className="text-xs font-semibold text-[var(--text-soft)]">Category</span>
            <select
              value={formData.category}
              onChange={(event) => setFormData((current) => ({ ...current, category: event.target.value }))}
              className="w-full rounded-xl border border-white/30 bg-white/75 px-3 py-2 text-sm text-[var(--text-strong)] outline-none ring-[var(--accent-soft)] transition focus:ring-2 dark:border-white/10 dark:bg-zinc-900/65"
            >
              {categoryOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 md:col-span-2">
            <span className="text-xs font-semibold text-[var(--text-soft)]">Purpose</span>
            <input
              value={formData.purpose}
              onChange={(event) => setFormData((current) => ({ ...current, purpose: event.target.value }))}
              className="w-full rounded-xl border border-white/30 bg-white/75 px-3 py-2 text-sm text-[var(--text-strong)] shadow-inner outline-none ring-[var(--accent-soft)] transition focus:ring-2 dark:border-white/10 dark:bg-zinc-900/65"
              placeholder="Where and how this calculator is used"
            />
            {errors.purpose ? <p className="text-xs text-rose-600 dark:text-rose-400">{errors.purpose}</p> : null}
          </label>

          <label className="space-y-1 md:col-span-2">
            <span className="text-xs font-semibold text-[var(--text-soft)]">Message</span>
            <textarea
              value={formData.message}
              onChange={(event) => setFormData((current) => ({ ...current, message: event.target.value }))}
              className="min-h-28 w-full rounded-xl border border-white/30 bg-white/75 px-3 py-2 text-sm text-[var(--text-strong)] shadow-inner outline-none ring-[var(--accent-soft)] transition focus:ring-2 dark:border-white/10 dark:bg-zinc-900/65"
              placeholder="Include formula requirements, preferred units, and expected outputs"
            />
            {errors.message ? <p className="text-xs text-rose-600 dark:text-rose-400">{errors.message}</p> : null}
          </label>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <RippleButton
            type="submit"
            disabled={isSubmitting}
            className="border border-[var(--accent-strong)] bg-[var(--accent-strong)] text-white hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? "Submitting..." : "Submit Request"}
          </RippleButton>
          <p className="text-xs text-[var(--text-muted)]">
            API endpoint is ready for email or database integrations.
          </p>
        </div>
      </form>

      <aside className="glass-panel rounded-3xl p-6">
        <h2 className="text-sm font-black uppercase tracking-[0.16em] text-[var(--accent-ink)]">What happens next</h2>
        <ul className="mt-4 space-y-2 text-sm text-[var(--text-soft)]">
          <li>- Request is validated and saved through the platform API.</li>
          <li>- Inputs are reviewed for category fit and implementation complexity.</li>
          <li>- Priority is assigned based on impact and repeat demand.</li>
          <li>- You can be notified once the tool ships.</li>
        </ul>
      </aside>

      {toast ? (
        <div
          className={`fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border px-4 py-2 text-xs font-semibold shadow-xl ${
            toast.type === "success"
              ? "border-emerald-400/30 bg-emerald-400/15 text-emerald-700 dark:text-emerald-300"
              : "border-rose-400/30 bg-rose-400/15 text-rose-700 dark:text-rose-300"
          }`}
        >
          {toast.text}
        </div>
      ) : null}
    </section>
  );
}
