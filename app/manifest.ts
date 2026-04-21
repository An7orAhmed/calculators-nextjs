import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Calculate Pro",
    short_name: "Calc Pro",
    description: "Modern electronics calculator platform for design, analysis, and troubleshooting.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f8fb",
    theme_color: "#0f9db7",
    lang: "en",
    orientation: "portrait",
    icons: [
      {
        src: "/icon-192.svg",
        sizes: "192x192",
        type: "image/svg+xml",
      },
      {
        src: "/icon-512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
      },
    ],
  };
}
