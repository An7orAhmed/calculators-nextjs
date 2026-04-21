"use client";

import { useTheme } from "@/components/providers/theme-provider";
import { cn } from "@/lib/cn";

const options = [
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
  { id: "system", label: "Auto" },
] as const;

export function ThemeToggle() {
  const { themePreference, setThemePreference } = useTheme();

  return (
    <div className="inline-flex items-center rounded-full border border-white/30 bg-white/60 p-1 text-xs font-semibold text-zinc-700 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/65 dark:text-zinc-100">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          onClick={() => setThemePreference(option.id)}
          className={cn(
            "rounded-full px-3 py-1.5 transition-all duration-300",
            themePreference === option.id
              ? "bg-[var(--accent-strong)] text-white shadow-md"
              : "text-zinc-600 hover:bg-white/70 dark:text-zinc-300 dark:hover:bg-zinc-800/70"
          )}
          aria-pressed={themePreference === option.id}
          aria-label={`Switch to ${option.label} mode`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
