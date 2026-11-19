import Link from "next/link";

import { departements, tribunaux } from "@/data/referentiel";
import { formatDateTexte, formatPrix } from "@/lib/format";
import { urlVentes } from "@/lib/search-params";
import { nomRegion } from "@/lib/territoires";
import type { FiltresVentes } from "@/lib/ventes";

export const statutsResultat = [
  ["adjugee", "Adjugée"],
  ["surenchere", "Surenchère possible"],
  ["non-requise", "Vente non requise"],
  ["carence", "Carence d'enchères"],
  ["reportee", "Vente reportée"],
] as const;

const sans = <T,>(liste: T[] | undefined, v: T) =>
  liste?.filter((x) => x !== v);

const visites = {
  "a-venir": "Visite à venir",
  passee: "Visite déjà passée",
  aucune: "Pas de visite annoncée",
};

/** Une étiquette par critère actif, chacune avec l'URL de la liste sans ce critère. */
function etiquettes(f: FiltresVentes, fixes: (keyof FiltresVentes)[]) {
  const liste: { label: string; sans: FiltresVentes }[] = [];
  const ajouter = (
    cle: keyof FiltresVentes,
    label: string,
    sansCritere: FiltresVentes,
  ) => {
    if (!fixes.includes(cle)) liste.push({ label, sans: sansCritere });
  };

  if (f.q) ajouter("q", `« ${f.q} »`, { ...f, q: undefined });
  if (f.region)
    ajouter("region", nomRegion(f.region), { ...f, region: undefined });
  if (f.departement) {
    const d = departements.find((x) => x.code === f.departement);
    ajouter("departement", d ? `${d.nom} (${d.code})` : f.departement, {
      ...f,
      departement: undefined,
    });
  }
  if (f.commune) ajouter("commune", f.commune, { ...f, commune: undefined });
  for (const t of f.typesVente ?? [])
    ajouter(
      "typesVente",
      t === "tribunal" ? "Au tribunal" : "Chez le notaire",
      { ...f, typesVente: sans(f.typesVente, t) },
    );
  if (f.tribunal) {
    const t = tribunaux.find((x) => x.code === f.tribunal);
    ajouter("tribunal", `TJ de ${t?.nom ?? f.tribunal}`, {
      ...f,
      tribunal: undefined,
    });
  }
  if (f.date)
    ajouter("date", `Le ${formatDateTexte(f.date)}`, { ...f, date: undefined });
  for (const r of f.resultats ?? [])
    ajouter("resultats", statutsResultat.find(([v]) => v === r)?.[1] ?? r, {
      ...f,
      resultats: sans(f.resultats, r),
    });
  for (const t of f.types ?? [])
    ajouter("types", t, { ...f, types: sans(f.types, t) });
  if (f.prixMin)
    ajouter("prixMin", `Dès ${formatPrix(f.prixMin)}`, {
      ...f,
      prixMin: undefined,
    });
  if (f.prixMax)
    ajouter("prixMax", `Jusqu'à ${formatPrix(f.prixMax)}`, {
      ...f,
      prixMax: undefined,
    });
  for (const o of f.occupations ?? [])
    ajouter("occupations", o, { ...f, occupations: sans(f.occupations, o) });
  if (f.visite)
    ajouter("visite", visites[f.visite], { ...f, visite: undefined });
  if (f.reference)
    ajouter("reference", `Réf. ${f.reference}`, { ...f, reference: undefined });
  return liste;
}

/** Critères appliqués à la liste, supprimables un à un ou tous ensemble. */
export function FiltresActifs({
  filtres,
  vue,
  chemin,
  fixes = [],
}: {
  filtres: FiltresVentes;
  vue?: string;
  chemin?: string;
  /** Critères imposés par la page (ex. département d'une page département) : ni affichés ni supprimables */
  fixes?: (keyof FiltresVentes)[];
}) {
  const liste = etiquettes(filtres, fixes);
  if (liste.length === 0) return null;

  // « Tout effacer » garde le tri et les critères imposés
  const base: FiltresVentes = { tri: filtres.tri };
  for (const cle of fixes) Object.assign(base, { [cle]: filtres[cle] });

  return (
    <ul
      className="flex flex-wrap items-center gap-2"
      aria-label="Filtres appliqués"
    >
      {liste.map((e) => (
        <li key={e.label}>
          <Link
            href={urlVentes(e.sans, { vue, chemin })}
            scroll={false}
            aria-label={`Retirer le filtre ${e.label}`}
            className="flex items-center gap-1.5 rounded-full border border-line bg-white py-1 pr-2.5 pl-3 text-sm text-ink transition-colors hover:border-ink/40"
          >
            {e.label}
            <svg
              viewBox="0 0 24 24"
              className="size-3.5 text-muted"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </Link>
        </li>
      ))}
      <li>
        <Link
          href={urlVentes(base, { vue, chemin })}
          scroll={false}
          className="ml-1 text-sm font-semibold text-brand-dark hover:text-brand"
        >
          Tout effacer
        </Link>
      </li>
    </ul>
  );
}
