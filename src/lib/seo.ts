import type { Metadata } from "next";

import { site } from "@/lib/site";

/** URL absolue à partir d'un chemin du site. */
export const urlAbsolue = (chemin = "/") => new URL(chemin, site.url).toString();

type OptionsMetadata = {
  titre: string;
  description: string;
  /** Chemin canonique, ex. « /ventes » */
  chemin: string;
  image?: string;
  type?: "website" | "article";
  /** Dates ISO, pour les articles */
  publie?: string;
  /** Exclut la page des moteurs (comptes, pages techniques) */
  noindex?: boolean;
  /** Titre affiché tel quel, sans le suffixe « | Vench » */
  titreAbsolu?: boolean;
};

/** Métadonnées complètes d'une page : canonique, Open Graph, Twitter, robots. */
export function construireMetadata({
  titre,
  description,
  chemin,
  image,
  type = "website",
  publie,
  noindex,
  titreAbsolu,
}: OptionsMetadata): Metadata {
  const images = image ? [{ url: image }] : undefined;
  description = resumer(description, 160);
  return {
    title: titreAbsolu ? { absolute: titre } : titre,
    description,
    alternates: { canonical: chemin },
    openGraph: {
      type,
      url: chemin,
      title: titre,
      description,
      siteName: site.nom,
      locale: "fr_FR",
      ...(images && { images }),
      ...(type === "article" && publie && { publishedTime: publie }),
    },
    twitter: { card: "summary_large_image", title: titre, description, ...(images && { images }) },
    ...(noindex && { robots: { index: false, follow: true } }),
  };
}

/** Coupe un texte à la longueur conseillée pour une meta description (~155 caractères). */
export function resumer(texte: string, max = 155) {
  const t = texte.replace(/\s+/g, " ").trim();
  return t.length <= max ? t : t.slice(0, max).replace(/\s+\S*$/, "") + "…";
}

/** Texte brut d'un fragment HTML (pour descriptions et données structurées). */
export const texteBrut = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();

/* -------------------------------------------------------------------------- */
/* Données structurées schema.org                                              */
/* -------------------------------------------------------------------------- */

export const ID_ORGANISATION = `${site.url}/#organisation`;
export const ID_SITE = `${site.url}/#site`;

export const organisation = {
  "@type": "Organization",
  "@id": ID_ORGANISATION,
  name: site.nom,
  url: site.url,
  logo: urlAbsolue("/img/logo.svg"),
  description:
    "Plateforme de référencement des ventes aux enchères immobilières judiciaires en France, réalisée par des acteurs de la presse judiciaire.",
  areaServed: { "@type": "Country", name: "France" },
  knowsAbout: [
    "Ventes aux enchères immobilières",
    "Ventes judiciaires",
    "Saisie immobilière",
    "Licitation",
    "Adjudication",
    "Surenchère",
  ],
};

export const siteWeb = {
  "@type": "WebSite",
  "@id": ID_SITE,
  name: site.nom,
  url: site.url,
  inLanguage: "fr-FR",
  publisher: { "@id": ID_ORGANISATION },
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${site.url}/ventes?q={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
};

export type Miette = { href?: string; label: string };

/** Fil d'Ariane (BreadcrumbList), « Accueil » inclus. */
export function filAriane(miettes: Miette[]) {
  const elements = [{ href: "/", label: "Accueil" }, ...miettes];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: elements.map((m, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: m.label,
      ...(m.href && { item: urlAbsolue(m.href) }),
    })),
  };
}
