import { cacheLife } from "next/cache";

import { articles } from "@/data/articles";
import { departements, tribunaux } from "@/data/referentiel";
import { ventes } from "@/data/ventes";
import type { Article, StatutResultat, TypeVente, Vente } from "@/lib/types";

// Couche d'accès aux données : seul endroit à modifier pour brancher l'API.

export type FiltreVisite = "a-venir" | "passee" | "aucune";
export type Tri = "date" | "prix-asc" | "prix-desc" | "recent";

export type FiltresVentes = {
  q?: string;
  region?: string;
  departement?: string;
  /** Commune ou code postal */
  commune?: string;
  /** Tribunal (audience) et/ou notaire */
  typesVente?: TypeVente[];
  tribunal?: string;
  /** Jour d'audience précis (AAAA-MM-JJ) */
  date?: string;
  /** Plusieurs types possibles (?type=Maison&type=Appartement) */
  types?: string[];
  prixMin?: number;
  prixMax?: number;
  occupations?: string[];
  visite?: FiltreVisite;
  /** Référence Vench de la vente (identifiant) */
  reference?: string;
  /** Résultats : adjugée, surenchère possible, non vendue… */
  resultats?: StatutResultat[];
  tri?: Tri;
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

/** Noms du département et du tribunal, pour que la recherche libre les trouve aussi. */
const nomDepartement = new Map(departements.map((d) => [d.code, d.nom]));
const nomTribunal = new Map(tribunaux.map((t) => [t.code, t.nom]));

/** Délai de surenchère après l'audience (jours) */
export const DELAI_SURENCHERE = 10;

/** Résultat d'une vente passée : adjugée (ou encore en période de surenchère), non vendue, ou en attente. */
export function statutResultat(v: Vente, ref: string): StatutResultat {
  if (v.prixAdjudication !== undefined) {
    const jours = Math.round((Date.parse(ref) - Date.parse(v.dateVente)) / 86_400_000);
    return jours <= DELAI_SURENCHERE ? "surenchere" : "adjugee";
  }
  return v.issue ?? "attente";
}

/** Critères communs aux ventes à venir et aux résultats (hors date de référence). */
function correspond(v: Vente, filtres: FiltresVentes, ref: string) {
  const q = filtres.q ? normaliser(filtres.q) : "";
  const commune = filtres.commune ? normaliser(filtres.commune) : "";
  const reference = filtres.reference?.replace(/\D/g, "");
  const prochaineVisite = v.visites.some((x) => x.date >= ref);
  return (
    (!q ||
      normaliser(
        `${v.titre} ${v.ville} ${v.codePostal} ${v.id} ${nomDepartement.get(v.departementCode) ?? ""} ${nomTribunal.get(v.tribunalCode) ?? ""}`,
      ).includes(q)) &&
    (!commune || normaliser(`${v.ville} ${v.codePostal}`).includes(commune)) &&
    (!filtres.region || v.region === filtres.region) &&
    (!filtres.departement || v.departementCode === filtres.departement) &&
    (!filtres.typesVente?.length || filtres.typesVente.includes(v.typeVente)) &&
    (!filtres.tribunal || v.tribunalCode === filtres.tribunal) &&
    (!filtres.date || v.dateVente === filtres.date) &&
    (!filtres.types?.length || filtres.types.includes(v.type)) &&
    (!filtres.prixMin || v.miseAPrix >= filtres.prixMin) &&
    (!filtres.prixMax || v.miseAPrix <= filtres.prixMax) &&
    (!filtres.occupations?.length || filtres.occupations.includes(v.occupation)) &&
    (!filtres.visite ||
      (filtres.visite === "a-venir" && prochaineVisite) ||
      (filtres.visite === "passee" && v.visites.length > 0 && !prochaineVisite) ||
      (filtres.visite === "aucune" && v.visites.length === 0)) &&
    (!reference || String(v.id) === reference) &&
    (!filtres.resultats?.length || filtres.resultats.includes(statutResultat(v, ref)))
  );
}

function trier(liste: Vente[], tri: Tri, passees = false) {
  return liste.sort((a, b) =>
    tri === "prix-asc"
      ? a.miseAPrix - b.miseAPrix
      : tri === "prix-desc"
        ? b.miseAPrix - a.miseAPrix
        : tri === "recent"
          ? b.datePublication.localeCompare(a.datePublication)
          : passees
            ? b.dateVente.localeCompare(a.dateVente)
            : a.dateVente.localeCompare(b.dateVente),
  );
}

export async function getVentesAVenir(filtres: FiltresVentes = {}): Promise<Vente[]> {
  "use cache";
  cacheLife("hours");
  const ref = aujourdhui();
  return trier(
    ventes.filter((v) => v.dateVente >= ref && correspond(v, filtres, ref)),
    filtres.tri ?? "date",
  );
}

/** Ventes dont l'audience est passée (résultats), de la plus récente à la plus ancienne par défaut. */
export async function getResultats(filtres: FiltresVentes = {}): Promise<Vente[]> {
  "use cache";
  cacheLife("hours");
  const ref = aujourdhui();
  return trier(
    ventes.filter((v) => v.dateVente < ref && correspond(v, filtres, ref)),
    filtres.tri ?? "date",
    true,
  );
}

/** Date du jour (AAAA-MM-JJ), mise en cache avec les données qui en dépendent. */
export async function dateDuJour() {
  "use cache";
  cacheLife("hours");
  return aujourdhui();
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

/**
 * Repère de prix : mise à prix × rapport moyen « prix adjugé / mise à prix » des ventes adjugées du même type
 * (tous types confondus s'il y en a trop peu). Indicatif.
 */
export async function getRepereDePrix(vente: Vente): Promise<{ montant: number; comparables: number } | undefined> {
  "use cache";
  cacheLife("hours");
  const adjugees = ventes.filter((v) => v.prixAdjudication !== undefined && v.miseAPrix > 0 && v.id !== vente.id);
  const memeType = adjugees.filter((v) => v.type === vente.type);
  const base = memeType.length >= 3 ? memeType : adjugees;
  if (base.length === 0) return undefined;
  const rapport = base.reduce((t, v) => t + v.prixAdjudication! / v.miseAPrix, 0) / base.length;
  return { montant: Math.round((vente.miseAPrix * rapport) / 1000) * 1000, comparables: base.length };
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
