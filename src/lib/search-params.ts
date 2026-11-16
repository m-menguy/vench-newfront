import type { StatutResultat, TypeVente } from "@/lib/types";
import type { FiltresVentes } from "@/lib/ventes";

export type SearchParams = Record<string, string | string[] | undefined>;

const un = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
const tous = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []).filter(Boolean);
const montant = (v: string | string[] | undefined) => {
  const n = Number(un(v));
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

const tris = ["date", "prix-asc", "prix-desc", "recent"] as const;
const visites = ["a-venir", "passee", "aucune"] as const;
const statuts = ["adjugee", "surenchere", "non-requise", "carence", "reportee", "attente"] as const;
const jour = (v: string | undefined) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined);
const parmi = <T extends string>(liste: readonly T[], v: string | undefined) =>
  liste.includes(v as T) ? (v as T) : undefined;

/** Convertit les paramètres d'URL de /ventes en filtres typés. */
export function parseFiltres(sp: SearchParams): FiltresVentes {
  return {
    q: un(sp.q),
    region: un(sp.region),
    departement: un(sp.departement),
    commune: un(sp.commune),
    typesVente: tous(sp.typeVente).filter((t): t is TypeVente => t === "tribunal" || t === "notaire"),
    tribunal: un(sp.tribunal),
    date: jour(un(sp.date)),
    types: tous(sp.type),
    prixMin: montant(sp.prixMin),
    prixMax: montant(sp.prixMax),
    occupations: tous(sp.occupation),
    visite: parmi(visites, un(sp.visite)),
    reference: un(sp.reference),
    resultats: tous(sp.resultat).filter((r): r is StatutResultat => (statuts as readonly string[]).includes(r)),
    tri: parmi(tris, un(sp.tri)) ?? "date",
  };
}

/** Nombre de critères actifs (hors tri). */
export function nombreFiltres(f: FiltresVentes) {
  return (
    [f.q, f.region, f.departement, f.commune, f.tribunal, f.date, f.prixMin || f.prixMax, f.visite, f.reference].filter(
      Boolean,
    ).length +
    (f.typesVente?.length ?? 0) +
    (f.types?.length ?? 0) +
    (f.occupations?.length ?? 0) +
    (f.resultats?.length ?? 0)
  );
}

/** Reconstruit une URL /ventes à partir de filtres (et d'options d'affichage). */
export function urlVentes(f: FiltresVentes, options: { page?: number; vue?: string; chemin?: string } = {}) {
  const p = new URLSearchParams();
  const ajouter = (cle: string, v: string | number | undefined) =>
    v !== undefined && v !== "" && p.append(cle, String(v));
  ajouter("q", f.q);
  ajouter("region", f.region);
  ajouter("departement", f.departement);
  ajouter("commune", f.commune);
  for (const t of f.typesVente ?? []) ajouter("typeVente", t);
  ajouter("tribunal", f.tribunal);
  ajouter("date", f.date);
  for (const t of f.types ?? []) ajouter("type", t);
  ajouter("prixMin", f.prixMin);
  ajouter("prixMax", f.prixMax);
  for (const o of f.occupations ?? []) ajouter("occupation", o);
  ajouter("visite", f.visite);
  ajouter("reference", f.reference);
  for (const r of f.resultats ?? []) ajouter("resultat", r);
  if (f.tri && f.tri !== "date") ajouter("tri", f.tri);
  if (options.vue && options.vue !== "liste") ajouter("vue", options.vue);
  if (options.page && options.page > 1) ajouter("page", options.page);
  const qs = p.toString();
  const chemin = options.chemin ?? "/ventes";
  return qs ? `${chemin}?${qs}` : chemin;
}
