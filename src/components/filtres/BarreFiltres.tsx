import Link from "next/link";

import {
  FiltreBudget,
  FiltreDisponibilite,
  FiltreLocalisation,
  FiltreTri,
  FiltreTribunal,
  FiltreTypes,
} from "@/components/filtres/Filtres";
import { FormulaireRecherche } from "@/components/filtres/FormulaireRecherche";
import { formatPrix } from "@/lib/format";
import { urlVentes } from "@/lib/search-params";
import { getDepartement, getTribunal, type FiltresVentes } from "@/lib/ventes";

/** Barre de filtres horizontale de /ventes (collante sous l'en-tête). */
export function BarreFiltres({ filtres }: { filtres: FiltresVentes }) {
  return (
    <div className="sticky top-[5.75rem] z-30 border-b border-line/70 bg-white/95 backdrop-blur">
      {/* La clé force la réinitialisation des menus quand l'URL change */}
      <FormulaireRecherche key={urlVentes(filtres)} className="container-site flex flex-wrap items-center gap-2 py-3">
        <label className="flex min-w-56 flex-1 items-center gap-2 rounded-xl border border-line px-3 focus-within:border-brand lg:max-w-72">
          <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
            <circle cx="12" cy="9.5" r="2.5" />
          </svg>
          <span className="sr-only">Ville, code postal ou référence</span>
          <input
            name="q"
            defaultValue={filtres.q}
            placeholder="Ville, code postal, référence…"
            className="w-full bg-transparent py-2.5 text-sm outline-none"
          />
        </label>
        <FiltreLocalisation region={filtres.region} departement={filtres.departement} />
        <FiltreTypes defaut={filtres.types} />
        <FiltreBudget min={filtres.prixMin} max={filtres.prixMax} />
        <FiltreDisponibilite defaut={filtres.occupation} />
        <FiltreTribunal defaut={filtres.tribunal} />
        <button type="submit" className="btn-primary rounded-xl px-5 py-3">
          Rechercher
        </button>
        <FiltreTri defaut={filtres.tri} className="ml-auto" />
      </FormulaireRecherche>
    </div>
  );
}

/** Pastilles des filtres actifs, chacune retire son filtre au clic. */
export function FiltresActifs({ filtres }: { filtres: FiltresVentes }) {
  const sans = (patch: Partial<FiltresVentes>) => urlVentes({ ...filtres, ...patch });
  const dep = filtres.departement ? getDepartement(filtres.departement) : undefined;
  const tj = filtres.tribunal ? getTribunal(filtres.tribunal) : undefined;

  const actifs = [
    filtres.q && { label: `« ${filtres.q} »`, href: sans({ q: undefined }) },
    filtres.region && { label: filtres.region, href: sans({ region: undefined }) },
    dep && { label: `${dep.code} ${dep.nom}`, href: sans({ departement: undefined }) },
    ...(filtres.types ?? []).map((t) => ({ label: t, href: sans({ types: filtres.types!.filter((x) => x !== t) }) })),
    (filtres.prixMin || filtres.prixMax) && {
      label: [filtres.prixMin && `≥ ${formatPrix(filtres.prixMin)}`, filtres.prixMax && `≤ ${formatPrix(filtres.prixMax)}`]
        .filter(Boolean)
        .join(" et "),
      href: sans({ prixMin: undefined, prixMax: undefined }),
    },
    filtres.occupation && { label: filtres.occupation, href: sans({ occupation: undefined }) },
    tj && { label: `TJ de ${tj.nom}`, href: sans({ tribunal: undefined }) },
  ].filter((x): x is { label: string; href: string } => Boolean(x));

  if (actifs.length === 0) return null;

  return (
    <ul className="flex flex-wrap items-center gap-2">
      {actifs.map((a) => (
        <li key={a.href}>
          <Link
            href={a.href}
            className="group inline-flex items-center gap-1.5 rounded-full bg-brand-soft py-1 pr-2 pl-3 font-display text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
            aria-label={`Retirer le filtre ${a.label}`}
          >
            {a.label}
            <span aria-hidden className="text-base leading-none">×</span>
          </Link>
        </li>
      ))}
      <li>
        <Link href={urlVentes({ tri: filtres.tri })} className="text-sm text-muted underline hover:text-ink">
          Tout effacer
        </Link>
      </li>
    </ul>
  );
}
