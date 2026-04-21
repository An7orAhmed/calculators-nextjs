import type { Metadata } from "next";

import { CalculatorBrowser } from "@/components/calculators/calculator-browser";

export const metadata: Metadata = {
  title: "Calculator Browser",
  description:
    "Search and filter electronics calculators by category, trending usage, favorites, and recent activity.",
};

interface CalculatorsPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function CalculatorsPage({ searchParams }: CalculatorsPageProps) {
  const { q } = await searchParams;

  return <CalculatorBrowser initialQuery={q ?? ""} />;
}
