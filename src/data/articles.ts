import type { Article } from "@/lib/types";

import donnees from "./articles.json";

// Articles importés depuis le blog de vench.fr (HTML nettoyé, images dans public/img/blog/).
// À terme : à remplacer par le CMS / la base de données.
export const articles = donnees as Article[];

export const categoriesArticles = [
  "Guide des ventes aux enchères immobilières",
  "Actualités",
  "Zoom sur les enchères régionales",
] as const satisfies readonly Article["categorie"][];
