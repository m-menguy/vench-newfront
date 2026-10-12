import type { NextConfig } from "next";

import articles from "./src/data/articles.json";
import editorial from "./src/data/editorial.json";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Redirections permanentes depuis les URL de l'ancien site (préserve le référencement acquis).
  // Les URL de départements et de ventes sont gérées dans src/proxy.ts (normalisation des noms).
  async redirects() {
    const pages: Record<string, string> = {
      "/index.html": "/",
      "/actualites-des-ventes-aux-encheres.html": "/blog",
      "/prochaines-ventes-aux-encheres.html": "/ventes",
      "/calendrier-des-ventes-par-tribunal-judiciaire.html": "/calendrier",
      "/resultats-des-ventes-encheres-immobilieres.html": "/resultats",
      "/liste-des-tribunaux-judiciaires-en-france.html": "/tribunaux",
      "/abonnement-vench-ventes-aux-encheres.html": "/abonnement",
      "/mon-compte-vench.html": "/mon-compte",
      "/contact.html": "/contact",
      "/demande-d-information-services-vench.html": "/contact",
      "/avocat-des-ventes-se-faire-representer.html": "/contact",
      "/foire-aux-questions-vench.html": "/faq",
      "/glossaire-de-la-vente-aux-encheres.html": "/glossaire",
      "/guide-ventes-encheres-immobilieres.html": "/guide",
      "/deposer-une-annonce-vench.html": "/deposer-une-annonce",
      "/qui-sommes-nous-vench.html": "/qui-sommes-nous",
      "/services-professionnels.html": "/services-professionnels",
      "/mentions-legales.html": "/mentions-legales",
      "/informations-cookies.html": "/informations-cookies",
    };
    return [
      ...Object.entries(pages).map(([source, destination]) => ({ source, destination, permanent: true })),
      ...articles.map((a) => ({ source: a.ancienneUrl, destination: `/blog/${a.slug}`, permanent: true })),
      ...editorial.guide.pages.map((p) => ({ source: p.ancienneUrl, destination: `/guide/${p.slug}`, permanent: true })),
    ];
  },
};

export default nextConfig;
