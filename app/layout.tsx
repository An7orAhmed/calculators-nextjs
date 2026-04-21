import type { Metadata } from "next";
import type { Viewport } from "next";
import { Plus_Jakarta_Sans, Space_Mono, Sora } from "next/font/google";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ServiceWorkerRegister } from "@/components/pwa/service-worker-register";
import { AppProviders } from "@/components/providers/app-providers";
import { KeyboardShortcuts } from "@/components/shortcuts/keyboard-shortcuts";
import "./globals.css";

const displayFont = Sora({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const bodyFont = Plus_Jakarta_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const monoFont = Space_Mono({
  variable: "--font-code",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://electrocalc.pro"),
  title: {
    default: "Calculate Pro",
    template: "%s | Calculate Pro",
  },
  description:
    "Modern electronics calculator platform with interactive formulas, diagrams, and engineering workflows.",
  applicationName: "Calculate Pro",
  keywords: [
    "electronics calculator",
    "ohms law calculator",
    "uart baud calculator",
    "pcb trace width",
    "embedded engineering",
    "power electronics tools",
  ],
  openGraph: {
    type: "website",
    title: "Calculate Pro",
    description:
      "A premium, interactive electronics calculator suite for engineers and embedded developers.",
    siteName: "Calculate Pro",
    url: "https://electrocalc.pro",
  },
  twitter: {
    card: "summary_large_image",
    title: "Calculate Pro",
    description:
      "All-in-one electronics calculator platform with live formulas and step-by-step outputs.",
  },
  icons: {
    icon: [{ url: "/icon", type: "image/png" }],
    apple: [{ url: "/apple-icon", type: "image/png" }],
  },
  alternates: {
    canonical: "/",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f8fb" },
    { media: "(prefers-color-scheme: dark)", color: "#080d14" },
  ],
};

const themeBootstrapScript = `
(() => {
  try {
    const stored = localStorage.getItem("ecalc-theme-preference");
    const preference = ["light", "dark", "system"].includes(stored ?? "") ? stored : "system";
    const system = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    const resolved = preference === "system" ? system : preference;
    document.documentElement.dataset.theme = resolved;
    document.documentElement.dataset.themePreference = preference;
  } catch {
    document.documentElement.dataset.theme = "light";
    document.documentElement.dataset.themePreference = "system";
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${displayFont.variable} ${bodyFont.variable} ${monoFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeBootstrapScript }} />
        <AppProviders>
          <ServiceWorkerRegister />
          <KeyboardShortcuts />
          <div className="relative flex min-h-screen flex-col">
            <SiteHeader />
            <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-8 md:px-8">{children}</main>
            <SiteFooter />
          </div>
        </AppProviders>
      </body>
    </html>
  );
}
