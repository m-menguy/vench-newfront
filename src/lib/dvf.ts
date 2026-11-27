import { cacheLife } from "next/cache";

import type { TypeDeBien } from "@/data/referentiel";

// Demandes de valeurs foncières (DVF) : ventes immobilières publiées en open data par la DGFiP,
// version géolocalisée d'Etalab (un fichier CSV par commune et par année, gratuit et sans clé).
const DVF = "https://files.data.gouv.fr/geo-dvf/latest/csv";
/** Années de mutations prises en compte (les plus récentes publiées) */
const ANNEES = 3;
/** Nombre minimal de ventes pour se limiter au code postal plutôt qu'à toute la commune */
const MIN_SECTEUR = 10;
const MIN_COMMUNE = 3;

export type PrixDvf = {
  /** Prix médian au m² */
  prixM2: number;
  /** Fourchette : 1er et 3e quartiles des prix au m² (la moitié centrale des ventes) */
  bas: number;
  haut: number;
  transactions: number;
  /** Code postal du bien (partie de la ville) ou commune entière */
  perimetre: "secteur" | "commune";
};

/** Type de bien Vench -> type de local DVF (null : terrain nu ; undefined : non comparable) */
const TYPE_LOCAL: Partial<Record<TypeDeBien, string | null>> = {
  Appartement: "Appartement",
  Maison: "Maison",
  "Biens à usage commercial": "Local industriel. commercial ou assimilé",
  Terrain: null,
};

/** Code INSEE de la commune, ou de l'arrondissement à Paris, Lyon et Marseille (DVF y est découpé ainsi). */
async function codeInsee(ville: string, codePostal: string): Promise<string | undefined> {
  "use cache";
  cacheLife("max");
  try {
    const arrondissement = await fetch(
      `https://geo.api.gouv.fr/communes?codePostal=${encodeURIComponent(codePostal)}&type=arrondissement-municipal&fields=code&limit=1`,
    );
    const [a] = arrondissement.ok ? ((await arrondissement.json()) as { code: string }[]) : [];
    if (a) return a.code;
    const commune = await fetch(
      `https://geo.api.gouv.fr/communes?codePostal=${encodeURIComponent(codePostal)}&nom=${encodeURIComponent(ville)}&fields=code&limit=1`,
    );
    const [c] = commune.ok ? ((await commune.json()) as { code: string }[]) : [];
    return c?.code;
  } catch {
    return undefined;
  }
}

/** Découpe une ligne CSV (champs éventuellement entre guillemets). */
function champs(ligne: string): string[] {
  const sortie: string[] = [];
  let courant = "";
  let guillemets = false;
  for (let i = 0; i < ligne.length; i++) {
    const c = ligne[i];
    if (guillemets && c === '"' && ligne[i + 1] === '"') {
      courant += '"';
      i++;
    } else if (c === '"') {
      guillemets = !guillemets;
    } else if (c === "," && !guillemets) {
      sortie.push(courant);
      courant = "";
    } else {
      courant += c;
    }
  }
  sortie.push(courant);
  return sortie;
}

type Mutation = { valeur: number; codePostal: string; locaux: Map<string, number>; terrains: Map<string, number>; valide: boolean };

/** Mutations d'une commune sur une année (lignes regroupées par identifiant de mutation). */
async function mutations(insee: string, annee: number): Promise<Map<string, Mutation>> {
  const reponse = await fetch(`${DVF}/${annee}/communes/${insee.slice(0, insee.startsWith("97") ? 3 : 2)}/${insee}.csv`);
  const resultat = new Map<string, Mutation>();
  if (!reponse.ok) return resultat;
  const [entete, ...lignes] = (await reponse.text()).split("\n");
  const col = Object.fromEntries(champs(entete).map((nom, i) => [nom, i]));
  for (const ligne of lignes) {
    if (!ligne) continue;
    const f = champs(ligne);
    const id = f[col.id_mutation];
    let m = resultat.get(id);
    if (!m) {
      m = { valeur: Number(f[col.valeur_fonciere]), codePostal: f[col.code_postal], locaux: new Map(), terrains: new Map(), valide: true };
      resultat.set(id, m);
    }
    // Ventes simples uniquement (ni échange, ni VEFA, ni adjudication, ni plusieurs dispositions)
    if (f[col.nature_mutation] !== "Vente" || f[col.numero_disposition] !== "000001") m.valide = false;
    const type = f[col.type_local];
    if (type && type !== "Dépendance") m.locaux.set(`${type}|${f[col.surface_reelle_bati]}|${f[col.lot1_numero]}`, Number(f[col.surface_reelle_bati]));
    if (f[col.surface_terrain]) m.terrains.set(f[col.id_parcelle], Number(f[col.surface_terrain]));
  }
  return resultat;
}

/** Quantile (0 à 1) par interpolation linéaire. */
const quantile = (valeurs: number[], q: number) => {
  const t = [...valeurs].sort((a, b) => a - b);
  const pos = (t.length - 1) * q;
  const i = Math.floor(pos);
  return t[i] + (t[Math.min(i + 1, t.length - 1)] - t[i]) * (pos - i);
};
const mediane = (valeurs: number[]) => quantile(valeurs, 0.5);

/**
 * Prix médian au m² des ventes DVF de biens du même type, dans le même code postal s'il y en a assez
 * (partie de la ville), sinon dans toute la commune. Indicatif ; undefined si trop peu de ventes.
 */
export async function getPrixDvf(type: TypeDeBien, ville: string, codePostal: string): Promise<PrixDvf | undefined> {
  "use cache";
  cacheLife("days");
  if (!(type in TYPE_LOCAL)) return undefined;
  const typeLocal = TYPE_LOCAL[type];
  const insee = await codeInsee(ville, codePostal);
  if (!insee) return undefined;

  const derniere = new Date().getFullYear() - 1;
  const annees = Array.from({ length: ANNEES }, (_, i) => derniere - i);
  const parAnnee = await Promise.all(annees.map((a) => mutations(insee, a).catch(() => new Map<string, Mutation>())));

  const ventes: { prixM2: number; codePostal: string }[] = [];
  for (const m of parAnnee.flatMap((p) => [...p.values()])) {
    if (!m.valide || !(m.valeur > 0)) continue;
    let surface: number;
    if (typeLocal === null) {
      // Terrain nu : aucun local bâti, surface totale des parcelles
      if (m.locaux.size > 0) continue;
      surface = [...m.terrains.values()].reduce((t, s) => t + s, 0);
    } else {
      // Un seul local, du bon type (hors dépendances) : sinon le prix couvre plusieurs biens
      if (m.locaux.size !== 1) continue;
      const [[cle, s]] = [...m.locaux];
      if (!cle.startsWith(`${typeLocal}|`)) continue;
      surface = s;
    }
    if (!(surface > 0)) continue;
    const prixM2 = m.valeur / surface;
    // Écarte les valeurs aberrantes (cessions symboliques, erreurs de saisie)
    if (typeLocal === null ? prixM2 < 1 || prixM2 > 5_000 : prixM2 < 300 || prixM2 > 40_000) continue;
    ventes.push({ prixM2, codePostal: m.codePostal });
  }

  const secteur = ventes.filter((v) => v.codePostal === codePostal);
  const [base, perimetre] = secteur.length >= MIN_SECTEUR ? [secteur, "secteur" as const] : [ventes, "commune" as const];
  if (base.length < MIN_COMMUNE) return undefined;
  const prix = base.map((v) => v.prixM2);
  return {
    prixM2: Math.round(mediane(prix)),
    bas: Math.round(quantile(prix, 0.25)),
    haut: Math.round(quantile(prix, 0.75)),
    transactions: base.length,
    perimetre,
  };
}

export { mediane, quantile };
