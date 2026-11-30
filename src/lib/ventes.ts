import { cacheLife } from "next/cache";

import { departements, tribunaux } from "@/data/referentiel";
import { ventes } from "@/data/ventes";
import { getPrixDvf, mediane, quantile } from "@/lib/dvf";
import type { StatutResultat, TypeVente, Vente } from "@/lib/types";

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

/** Jours restants pour surenchérir (0 : dernier jour, négatif : délai écoulé), à la date de référence. */
export function joursSurenchere(dateVente: string, ref: string): number {
  return DELAI_SURENCHERE - Math.round((Date.parse(ref) - Date.parse(dateVente)) / 86_400_000);
}

/** Dernier jour pour surenchérir (AAAA-MM-JJ). */
export function finSurenchere(dateVente: string): string {
  return new Date(Date.parse(dateVente) + DELAI_SURENCHERE * 86_400_000).toISOString().slice(0, 10);
}

/** Libellés des résultats de vente */
export const etiquettesResultat: Record<StatutResultat, string> = {
  adjugee: "Adjugée",
  surenchere: "Surenchère possible",
  "non-requise": "Vente non requise",
  carence: "Carence d'enchères",
  reportee: "Vente reportée",
  attente: "Résultat en attente",
};

/** Résultat d'une vente passée : adjugée (ou encore en période de surenchère), non vendue, ou en attente. */
export function statutResultat(v: Vente, ref: string): StatutResultat {
  if (v.prixAdjudication !== undefined) {
    return joursSurenchere(v.dateVente, ref) >= 0 ? "surenchere" : "adjugee";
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

/** Chiffres clés du bandeau d'accueil, calculés depuis les ventes : à venir, tribunaux concernés, résultats publiés. */
export async function getChiffresCles() {
  "use cache";
  cacheLife("hours");
  const ref = aujourdhui();
  const aVenir = ventes.filter((v) => v.dateVente >= ref);
  return {
    ventesAVenir: aVenir.length,
    tribunaux: new Set(aVenir.map((v) => v.tribunalCode)).size,
    resultats: ventes.filter((v) => v.dateVente < ref && v.prixAdjudication !== undefined).length,
  };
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

export type EstimationM2 = {
  /** Fourchette de prix d'adjudication au m² */
  bas: number;
  haut: number;
  /** Nombre d'enchères passées ayant servi au calcul */
  comparables: number;
  /** Vrai si la fourchette s'appuie sur DVF (sinon : enchères passées seules) */
  dvf: boolean;
};

/**
 * Comparables par ordre de proximité : même code postal (partie de la ville), même ville, même département,
 * puis toutes les ventes. On retient le premier niveau qui en compte assez.
 */
function plusProches<T extends { vente: Vente }>(vente: Vente, liste: T[], minimum: number): T[] {
  const niveaux = [
    (v: Vente) => v.ville === vente.ville && v.codePostal === vente.codePostal,
    (v: Vente) => v.ville === vente.ville,
    (v: Vente) => v.departementCode === vente.departementCode,
    () => true,
  ];
  for (const n of niveaux) {
    const retenus = liste.filter((c) => n(c.vente));
    if (retenus.length >= minimum) return retenus;
  }
  return liste;
}

/**
 * Estimation du prix d'adjudication au m², en fourchette, indicative :
 * fourchette DVF du secteur (1er–3e quartiles des prix au m²) × décote constatée aux enchères passées
 * les plus proches (prix adjugé / valeur DVF). Sans données DVF : prix adjugés au m² des enchères passées proches.
 * La fourchette ne commence pas sous la mise à prix ramenée au m² (les enchères démarrent à ce montant).
 */
export async function getEstimationM2(vente: Vente): Promise<EstimationM2 | undefined> {
  "use cache";
  cacheLife("hours");
  if (!vente.surface) return undefined;
  const surface = vente.surface;
  const adjugees = ventes.filter((v) => v.prixAdjudication !== undefined && v.surface && v.id !== vente.id);
  const plancher = vente.miseAPrix / surface;
  const fourchette = (bas: number, haut: number, comparables: number, dvf: boolean): EstimationM2 => {
    // Mise à prix au-dessus du bas de fourchette : on part de la mise à prix en gardant la largeur de la fourchette
    if (bas < plancher) [bas, haut] = [plancher, Math.max(haut, plancher + (haut - bas))];
    const pas = haut >= 5000 ? 100 : 50;
    const b = Math.round(bas / pas) * pas;
    return { bas: b, haut: Math.max(b + pas, Math.round(haut / pas) * pas), comparables, dvf };
  };

  const marche = await getPrixDvf(vente.type, vente.ville, vente.codePostal);
  if (marche) {
    const decotes = (
      await Promise.all(
        adjugees.map(async (v) => {
          const m = await getPrixDvf(v.type, v.ville, v.codePostal);
          return m && { vente: v, rapport: v.prixAdjudication! / (m.prixM2 * v.surface!) };
        }),
      )
    ).filter((d) => d !== undefined);
    const memeType = decotes.filter((d) => d.vente.type === vente.type);
    const base = plusProches(vente, memeType.length >= 3 ? memeType : decotes, 2);
    if (base.length > 0) {
      const decote = mediane(base.map((d) => d.rapport));
      return fourchette(marche.bas * decote, marche.haut * decote, base.length, true);
    }
  }

  const auM2 = adjugees.filter((v) => v.type === vente.type).map((v) => ({ vente: v, prix: v.prixAdjudication! / v.surface! }));
  const base = plusProches(vente, auM2, 2);
  if (base.length === 0) return undefined;
  const prix = base.map((d) => d.prix);
  return fourchette(quantile(prix, 0.25), quantile(prix, 0.75), base.length, false);
}

export async function getVente(slug: string): Promise<Vente | undefined> {
  return ventes.find((v) => v.slug === slug);
}

export async function getAllVenteSlugs(): Promise<string[]> {
  return ventes.map((v) => v.slug);
}

// Blog : voir src/lib/blog.ts (CMS du back office)
export { getArticle, getArticles, getArticlesLies, getCategoriesArticles, rechercherArticles } from "@/lib/blog";

export function getTribunal(code: string) {
  return tribunaux.find((t) => t.code === code);
}

export function getDepartementBySlug(slug: string) {
  return departements.find((d) => d.slug === slug);
}

export function getDepartement(code: string) {
  return departements.find((d) => d.code === code);
}
