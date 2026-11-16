"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { seDeconnecter } from "@/app/actions";

/* Favoris mémorisés dans le navigateur (même clé que le bouton cœur des cartes). */
const CLE = "vench:favoris";
const lire = () => {
  try {
    return localStorage.getItem(CLE);
  } catch {
    return null;
  }
};
const abonner = (rappel: () => void) => {
  window.addEventListener(CLE, rappel);
  window.addEventListener("storage", rappel);
  return () => {
    window.removeEventListener(CLE, rappel);
    window.removeEventListener("storage", rappel);
  };
};

/** Favoris du navigateur ; à la première visite, ceux du compte. */
function useFavoris(parDefaut: number[]) {
  const brut = useSyncExternalStore(abonner, lire, () => null);
  return brut === null ? parDefaut : (JSON.parse(brut) as number[]);
}

const icones = {
  tableau: <path d="M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z" />,
  favoris: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
  alertes: <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" />,
  abonnement: <path d="M3 6h18v12H3zM3 10h18M7 15h4" />,
  informations: <path d="M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4 21a8 8 0 0 1 16 0" />,
  sortie: <path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" />,
};

function Picto({ d }: { d: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {d}
    </svg>
  );
}

/** Menu latéral de l'espace abonné (sections du tableau de bord). */
export function MenuCompte({ favorisParDefaut, nbAlertes }: { favorisParDefaut: number[]; nbAlertes: number }) {
  const nbFavoris = useFavoris(favorisParDefaut).length;
  const entrees = [
    { href: "#tableau", label: "Tableau de bord", icone: icones.tableau },
    { href: "#favoris", label: "Favoris", icone: icones.favoris, n: nbFavoris },
    { href: "#alertes", label: "Alertes", icone: icones.alertes, n: nbAlertes },
    { href: "#abonnement", label: "Abonnement et factures", icone: icones.abonnement },
    { href: "#informations", label: "Mes informations", icone: icones.informations },
  ];
  const [actif, setActif] = useState("#tableau");

  return (
    <nav aria-label="Mon espace" className="lg:sticky lg:top-24">
      <ul className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
        {entrees.map((e) => (
          <li key={e.href} className="shrink-0">
            <a
              href={e.href}
              onClick={() => setActif(e.href)}
              aria-current={actif === e.href ? "true" : undefined}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
                actif === e.href ? "bg-brand-soft font-semibold text-ink" : "text-ink/75 hover:bg-white hover:text-ink"
              }`}
            >
              <span className={actif === e.href ? "text-brand" : "text-ink/50"}>
                <Picto d={e.icone} />
              </span>
              <span className="flex-1">{e.label}</span>
              {e.n !== undefined && <span className="text-xs text-muted">{e.n}</span>}
            </a>
          </li>
        ))}
        <li className="shrink-0 lg:mt-2 lg:border-t lg:border-line/70 lg:pt-2">
          <form action={seDeconnecter}>
            <button
              type="submit"
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink/60 hover:bg-white hover:text-ink"
            >
              <Picto d={icones.sortie} />
              Se déconnecter
            </button>
          </form>
        </li>
      </ul>
    </nav>
  );
}

/** Grille des favoris : les cartes sont rendues côté serveur, on n'affiche que les ventes en favori. */
export function GrilleFavoris({
  cartes,
  favorisParDefaut,
}: {
  cartes: { id: number; carte: React.ReactNode }[];
  favorisParDefaut: number[];
}) {
  const ids = useFavoris(favorisParDefaut);
  // Première visite : enregistre les favoris du compte pour que les cœurs des fiches soient cohérents
  useEffect(() => {
    if (lire() !== null) return;
    try {
      localStorage.setItem(CLE, JSON.stringify(favorisParDefaut));
      window.dispatchEvent(new Event(CLE));
    } catch {}
  }, [favorisParDefaut]);
  const visibles = cartes.filter((c) => ids.includes(c.id));
  if (visibles.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-line bg-white p-6 text-center text-sm text-muted">
        Aucune vente en favori. Touchez le cœur d&apos;une vente pour la retrouver ici.
      </p>
    );
  }
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {visibles.map((c) => (
        <li key={c.id}>{c.carte}</li>
      ))}
    </ul>
  );
}

/** Interrupteur « Active » d'une alerte (état local en attendant l'API). */
export function InterrupteurAlerte({ actifParDefaut, titre }: { actifParDefaut: boolean; titre: string }) {
  const [actif, setActif] = useState(actifParDefaut);
  return (
    <label className="flex cursor-pointer items-center gap-2 text-xs text-muted">
      <input
        type="checkbox"
        checked={actif}
        onChange={(e) => setActif(e.target.checked)}
        aria-label={`Alerte « ${titre} » active`}
        className="size-4 accent-brand"
      />
      {actif ? "Active" : "En pause"}
    </label>
  );
}
