import type { FiltresVentes } from "@/lib/ventes";

export type SearchParams = Record<string, string | string[] | undefined>;

const un = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
const tous = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []).filter(Boolean);
const montant = (v: string | string[] | undefined) => {
  const n = Number(un(v));
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

/** Convertit les paramètres d'URL de /ventes en filtres typés. */
export function parseFiltres(sp: SearchParams): FiltresVentes {
  const tri = un(sp.tri);
  return {
    q: un(sp.q),
    region: un(sp.region),
    types: tous(sp.type),
    tribunal: un(sp.tribunal),
    departement: un(sp.departement),
    occupation: un(sp.occupation),
    prixMin: montant(sp.prixMin),
    prixMax: montant(sp.prixMax),
    tri: tri === "prix-asc" || tri === "prix-desc" ? tri : "date",
  };
}

/** Reconstruit une URL /ventes à partir de filtres (pour retirer un filtre actif, par ex.). */
export function urlVentes(f: FiltresVentes) {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.region) p.set("region", f.region);
  if (f.departement) p.set("departement", f.departement);
  for (const t of f.types ?? []) p.append("type", t);
  if (f.prixMin) p.set("prixMin", String(f.prixMin));
  if (f.prixMax) p.set("prixMax", String(f.prixMax));
  if (f.occupation) p.set("occupation", f.occupation);
  if (f.tribunal) p.set("tribunal", f.tribunal);
  if (f.tri && f.tri !== "date") p.set("tri", f.tri);
  const qs = p.toString();
  return qs ? `/ventes?${qs}` : "/ventes";
}
