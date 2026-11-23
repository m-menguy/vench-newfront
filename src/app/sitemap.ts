import type { MetadataRoute } from "next";

import { guide } from "@/data/editorial";
import { departements, tribunaux } from "@/data/referentiel";
import { ventes } from "@/data/ventes";
import { urlAbsolue } from "@/lib/seo";
import { getArticles } from "@/lib/ventes";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getArticles();
  const pagesFixes: [string, number, MetadataRoute.Sitemap[number]["changeFrequency"]][] = [
    ["/", 1, "daily"],
    ["/ventes", 0.9, "daily"],
    ["/calendrier", 0.8, "daily"],
    ["/resultats", 0.8, "daily"],
    ["/guide", 0.8, "monthly"],
    ["/blog", 0.7, "weekly"],
    ["/faq", 0.7, "monthly"],
    ["/glossaire", 0.6, "monthly"],
    ["/tribunaux", 0.5, "monthly"],
    ["/abonnement", 0.5, "monthly"],
    ["/deposer-une-annonce", 0.5, "monthly"],
    ["/services-professionnels", 0.5, "monthly"],
    ["/qui-sommes-nous", 0.4, "yearly"],
    ["/contact", 0.3, "yearly"],
    ["/mentions-legales", 0.1, "yearly"],
    ["/informations-cookies", 0.1, "yearly"],
  ];

  return [
    ...pagesFixes.map(([chemin, priority, changeFrequency]) => ({ url: urlAbsolue(chemin), priority, changeFrequency })),
    ...ventes.map((v) => ({
      url: urlAbsolue(`/ventes/${v.slug}`),
      lastModified: v.datePublication,
      changeFrequency: "weekly" as const,
      priority: v.prixAdjudication === undefined ? 0.8 : 0.5,
      ...(v.image && { images: [urlAbsolue(v.image)] }),
    })),
    ...departements.map((d) => ({ url: urlAbsolue(`/departements/${d.slug}`), changeFrequency: "daily" as const, priority: 0.7 })),
    ...tribunaux.map((t) => ({ url: urlAbsolue(`/tribunaux/${t.slug}`), changeFrequency: "daily" as const, priority: 0.6 })),
    ...guide.pages.map((p) => ({ url: urlAbsolue(`/guide/${p.slug}`), changeFrequency: "monthly" as const, priority: 0.7 })),
    ...articles
      .filter((a) => !a.noindex)
      .map((a) => ({
        url: urlAbsolue(`/blog/${a.slug}`),
        lastModified: a.dateModification ?? a.date,
        changeFrequency: "monthly" as const,
        priority: 0.6,
        ...(a.image && { images: [urlAbsolue(a.image)] }),
      })),
  ];
}
