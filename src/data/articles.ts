import type { Article, CategorieArticle } from "@/lib/types";

import donnees from "./articles.json";

// Articles importés depuis le blog de vench.fr (HTML nettoyé, images dans public/img/blog/).
// Les articles sont désormais gérés dans le CMS du back office (voir src/lib/blog.ts) :
// ces données ne servent plus que de secours si le CMS est injoignable, et pour les redirections de next.config.ts.

export const categoriesArticles: CategorieArticle[] = [
  { slug: "guide", libelle: "Guide des ventes aux enchères immobilières", libelleCourt: "Guide", description: "" },
  { slug: "actualites", libelle: "Actualités", libelleCourt: "Actualités", description: "" },
  { slug: "zoom-regional", libelle: "Zoom sur les enchères régionales", libelleCourt: "Zoom régional", description: "" },
];

export const articles: Article[] = donnees.map((a) => {
  const c = categoriesArticles.find((x) => x.libelle === a.categorie);
  return { ...a, categorieSlug: c?.slug, categorieCourte: c?.libelleCourt ?? a.categorie };
});
