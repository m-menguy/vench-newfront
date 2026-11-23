import type { NextConfig } from "next";

import articlesLocaux from "./src/data/articles.json";
import editorial from "./src/data/editorial.json";

// CMS du blog (back office) : voir src/lib/blog.ts
const CMS_URL = process.env.CMS_URL ?? (process.env.NODE_ENV === "development" ? "http://localhost:3001" : undefined);

/** Anciennes URL des articles : celles du CMS (au démarrage / à la construction), sinon celles de l'import */
async function anciennesUrlArticles(): Promise<{ ancienneUrl?: string; slug: string }[]> {
  if (CMS_URL) {
    try {
      const r = await fetch(`${CMS_URL}/api/public/blog/articles`, { signal: AbortSignal.timeout(5000) });
      if (r.ok) return ((await r.json()) as { articles: { ancienneUrl?: string; slug: string }[] }).articles;
    } catch {
      // CMS injoignable : liste de l'import
    }
  }
  return articlesLocaux;
}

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
  // Images de la médiathèque du CMS, servies sous le domaine du site
  async rewrites() {
    return CMS_URL ? [{ source: "/medias/:fichier", destination: `${CMS_URL}/api/public/medias/:fichier` }] : [];
  },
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
      ...(await anciennesUrlArticles())
        .filter((a) => a.ancienneUrl?.startsWith("/"))
        .map((a) => ({ source: a.ancienneUrl!, destination: `/blog/${a.slug}`, permanent: true })),
      ...editorial.guide.pages.map((p) => ({ source: p.ancienneUrl, destination: `/guide/${p.slug}`, permanent: true })),
    ];
  },
};

export default nextConfig;
