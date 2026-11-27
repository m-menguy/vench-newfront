import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Inter, Source_Serif_4 } from "next/font/google";

import { CookieBanner } from "@/components/CookieBanner";
import { Footer } from "@/components/Footer";
import { EnTete } from "@/components/EnTete";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { organisation, siteWeb } from "@/lib/seo";
import { site } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  axes: ["opsz"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Vench – Ventes aux enchères immobilières judiciaires en France",
    template: "%s | Vench",
  },
  description: site.description,
  applicationName: site.nom,
  openGraph: {
    type: "website",
    siteName: site.nom,
    locale: "fr_FR",
    title: "Vench – Ventes aux enchères immobilières judiciaires en France",
    description: site.description,
  },
  twitter: { card: "summary_large_image" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  formatDetection: { telephone: false, email: false, address: false },
  category: "immobilier",
};

export const viewport: Viewport = {
  themeColor: "#ef7d00",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${inter.variable} ${sourceSerif.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <JsonLd donnees={{ "@context": "https://schema.org", "@graph": [organisation, siteWeb] }} />
        <a
          href="#contenu"
          className="sr-only z-50 rounded-md bg-brand px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Aller au contenu
        </a>
        {/* La session (cookies) est lue à la requête ; en attendant, l'en-tête par défaut */}
        <Suspense fallback={<Header />}>
          <EnTete />
        </Suspense>
        <main id="contenu" className="flex-1">
          {children}
        </main>
        <Footer />
        <CookieBanner />
      </body>
    </html>
  );
}
