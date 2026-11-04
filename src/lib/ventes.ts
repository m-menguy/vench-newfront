import { cacheLife } from "next/cache";

import { articles } from "@/data/articles";
import { departements, tribunaux } from "@/data/referentiel";
import { ventes } from "@/data/ventes";
import type { Article, Vente } from "@/lib/types";

// Couche d'accès aux données : seul endroit à modifier pour brancher l'API.

export type FiltresVentes = {
  q?: string;
  region?: string;
  /** Plusieurs types possibles (?type=Maison&type=Appartement) */
  types?: string[];
  tribunal?: string;
  departement?: string;
  prixMin?: number;
  prixMax?: number;
  occupation?: string;
  tri?: "date" | "prix-asc" | "prix-desc";
};

/** Minuscules sans accents, pour une recherche tolérante. */
const normaliser = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

/** Date du jour au format AAAA-MM-JJ (à n'appeler que dans un scope "use cache"). */
function aujourdhui(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function getVentesAVenir(filtres: FiltresVentes = {}): Promise<Vente[]> {
  "use cache";
  cacheLife("hours");
  const ref = aujourdhui();
  const q = filtres.q ? normaliser(filtres.q) : "";
  const resultat = ventes.filter(
    (v) =>
      v.dateVente >= ref &&
      (!q || normaliser(`${v.titre} ${v.ville} ${v.codePostal} ${v.id}`).includes(q)) &&
      (!filtres.region || v.region === filtres.region) &&
      (!filtres.types?.length || filtres.types.includes(v.type)) &&
      (!filtres.tribunal || v.tribunalCode === filtres.tribunal) &&
      (!filtres.departement || v.departementCode === filtres.departement) &&
      (!filtres.occupation || v.occupation === filtres.occupation) &&
      (!filtres.prixMin || v.miseAPrix >= filtres.prixMin) &&
      (!filtres.prixMax || v.miseAPrix <= filtres.prixMax),
  );
  const tri = filtres.tri ?? "date";
  return resultat.sort((a, b) =>
    tri === "prix-asc"
      ? a.miseAPrix - b.miseAPrix
      : tri === "prix-desc"
        ? b.miseAPrix - a.miseAPrix
        : a.dateVente.localeCompare(b.dateVente),
  );
}

export async function getSelectionDeLaSemaine(): Promise<Vente[]> {
  return [...(await getVentesAVenir())].sort((a, b) => b.dateVente.localeCompare(a.dateVente));
}

/** Ventes adjugées, de la plus récente à la plus ancienne. `depuisJours` : limite aux N derniers jours. */
export async function getVentesAdjugees({
  departement,
  depuisJours,
}: { departement?: string; depuisJours?: number } = {}): Promise<Vente[]> {
  "use cache";
  cacheLife("hours");
  const ref = aujourdhui();
  const debut = depuisJours ? new Date(Date.parse(ref) - depuisJours * 86_400_000).toISOString().slice(0, 10) : "";
  return ventes
    .filter((v) => v.dateVente < ref && v.dateVente >= debut && v.prixAdjudication !== undefined)
    .filter((v) => !departement || v.departementCode === departement)
    .sort((a, b) => b.dateVente.localeCompare(a.dateVente));
}

/** Activité d'un tribunal : ventes à venir (par date) et ventes adjugées. */
export async function getActiviteTribunal(code: string) {
  "use cache";
  cacheLife("hours");
  const ref = aujourdhui();
  const duTribunal = ventes.filter((v) => v.tribunalCode === code);
  return {
    aVenir: duTribunal.filter((v) => v.dateVente >= ref).sort((a, b) => a.dateVente.localeCompare(b.dateVente)),
    adjugees: duTribunal.filter((v) => v.dateVente < ref && v.prixAdjudication !== undefined),
  };
}

export async function getVente(slug: string): Promise<Vente | undefined> {
  return ventes.find((v) => v.slug === slug);
}

export async function getAllVenteSlugs(): Promise<string[]> {
  return ventes.map((v) => v.slug);
}

/** Articles du plus récent au plus ancien, filtrables par catégorie. */
export async function getArticles({ categorie, limite }: { categorie?: string; limite?: number } = {}) {
  const liste = categorie ? articles.filter((a) => a.categorie === categorie) : articles;
  return limite ? liste.slice(0, limite) : liste;
}

export async function getArticle(slug: string) {
  return articles.find((a) => a.slug === slug);
}

/** Articles de la même catégorie (hors article courant). */
export async function getArticlesLies(article: Article, limite = 3) {
  return articles.filter((a) => a.slug !== article.slug && a.categorie === article.categorie).slice(0, limite);
}

export function getTribunal(code: string) {
  return tribunaux.find((t) => t.code === code);
}

export function getDepartementBySlug(slug: string) {
  return departements.find((d) => d.slug === slug);
}

export function getDepartement(code: string) {
  return departements.find((d) => d.code === code);
}
