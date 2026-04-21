import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { calculatorCatalog, getCalculatorBySlug } from "@/lib/calculators/catalog";

interface CalculatorPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return calculatorCatalog.map((calculator) => ({ slug: calculator.slug }));
}

export async function generateMetadata({ params }: CalculatorPageProps): Promise<Metadata> {
  const { slug } = await params;
  const calculator = getCalculatorBySlug(slug);

  if (!calculator) {
    return {
      title: "Calculator Not Found",
      description: "The requested electronics calculator could not be found.",
    };
  }

  return {
    title: calculator.name,
    description: calculator.summary,
    alternates: {
      canonical: `/calculators/${calculator.slug}`,
    },
  };
}

export default async function CalculatorPage({ params }: CalculatorPageProps) {
  const { slug } = await params;
  const calculator = getCalculatorBySlug(slug);

  if (!calculator) {
    notFound();
  }

  const calculatorSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: calculator.name,
    applicationCategory: "EngineeringApplication",
    operatingSystem: "Any",
    url: `https://electrocalc.pro/calculators/${calculator.slug}`,
    description: calculator.summary,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(calculatorSchema) }}
      />
      <CalculatorWorkspace slug={calculator.slug} />
    </>
  );
}
