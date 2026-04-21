"use client";

import { useLanguage } from "@/components/providers/language-provider";

export function LanguageToggle() {
  const { locale, setLocale } = useLanguage();

  return (
    <div className="inline-flex rounded-full border border-white/30 bg-white/60 p-1 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/65">
      <button
        type="button"
        onClick={() => setLocale("en")}
        className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
          locale === "en"
            ? "bg-(--accent-strong) text-white"
            : "text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
        }`}
        aria-pressed={locale === "en"}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLocale("es")}
        className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
          locale === "es"
            ? "bg-(--accent-strong) text-white"
            : "text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
        }`}
        aria-pressed={locale === "es"}
      >
        ES
      </button>
    </div>
  );
}
