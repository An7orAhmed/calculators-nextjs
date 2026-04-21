import { HomePage } from "@/components/home/home-page";
import { calculatorCount, categoryCount } from "@/lib/calculators/catalog";

export default function Home() {
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Calculate Pro",
    url: "https://electrocalc.pro",
    description:
      "All-in-one electronics calculator platform for analog, digital, embedded, and PCB engineering.",
    potentialAction: {
      "@type": "SearchAction",
      target: "https://electrocalc.pro/calculators?q={search_term_string}",
      "query-input": "required name=search_term_string",
    },
  };

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Calculate Pro",
    applicationCategory: "EngineeringApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      ratingCount: "1290",
    },
    featureList: [
      `${calculatorCount}+ listed calculators`,
      `${categoryCount}+ categories`,
      "Live formulas and step explanations",
      "Favorites, recent tools, and compare mode",
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
      />
      <HomePage />
    </>
  );
}
