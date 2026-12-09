import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Fraunces, Inter } from "next/font/google";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SampleBanner } from "@/components/SampleBanner";
import { getCatalog } from "@/lib/data";
import { site } from "@/lib/site";
import "./globals.css";

// The font is wired to the --font-body variable used in src/styles/tokens.css.
const bodyFont = Inter({ variable: "--font-body", subsets: ["latin"], display: "swap" });
// Serif font for headings (--font-display in tokens.css).
const headingFont = Fraunces({ variable: "--font-heading", subsets: ["latin"], display: "swap" });

// Refresh every page (header categories etc.) from Supabase at most once an hour.
export const revalidate = 3600;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s | ${site.shortName}` },
  description: site.description,
  applicationName: site.name,
  verification: { google: "aTO2F8-OKw1k_emPXQLIF5C4IpDuX1stde9JTDG9AUg" },
  ...(site.noindex ? { robots: { index: false, follow: false } } : {}),
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { sampleMode } = await getCatalog();
  return (
    <html lang="en-IN" className={`${bodyFont.variable} ${headingFont.variable} antialiased`}>
      <body className="flex min-h-screen flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-surface focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        {sampleMode && <SampleBanner />}
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
