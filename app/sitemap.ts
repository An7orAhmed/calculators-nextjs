import type { MetadataRoute } from "next";

import { calculatorCatalog } from "@/lib/calculators/catalog";

const BASE_URL = "https://electrocalc.pro";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = ["", "/calculators", "/request", "/offline"].map(
    (path) => ({
      url: `${BASE_URL}${path}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: path === "" ? 1 : 0.75,
    })
  );

  const calculatorRoutes: MetadataRoute.Sitemap = calculatorCatalog.map((calculator) => ({
    url: `${BASE_URL}/calculators/${calculator.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: calculator.isPopular ? 0.92 : 0.7,
  }));

  return [...staticRoutes, ...calculatorRoutes];
}
