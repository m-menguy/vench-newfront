"use client";

import { useSyncExternalStore } from "react";

const CLE = "vench:favoris";
const EVENEMENT = "vench:favoris";

function lire(): string {
  try {
    return localStorage.getItem(CLE) ?? "[]";
  } catch {
    return "[]";
  }
}

function abonner(rappel: () => void) {
  window.addEventListener(EVENEMENT, rappel);
  window.addEventListener("storage", rappel);
  return () => {
    window.removeEventListener(EVENEMENT, rappel);
    window.removeEventListener("storage", rappel);
  };
}

/** État « favori » d'une vente et bascule, partagés entre tous les boutons de la page. */
export function useFavori(id: number) {
  const brut = useSyncExternalStore(abonner, lire, () => "[]");
  const favoris: number[] = JSON.parse(brut);
  const actif = favoris.includes(id);

  const basculer = () => {
    const suivants = actif ? favoris.filter((f) => f !== id) : [...favoris, id];
    try {
      localStorage.setItem(CLE, JSON.stringify(suivants));
    } catch {}
    window.dispatchEvent(new Event(EVENEMENT));
  };
  return { actif, basculer };
}

export const coeur = <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />;

/** Cœur « ajouter aux favoris », mémorisé dans le navigateur. */
export function BoutonFavori({ id, className = "" }: { id: number; className?: string }) {
  const { actif, basculer } = useFavori(id);

  return (
    <button
      type="button"
      onClick={basculer}
      aria-pressed={actif}
      aria-label={actif ? "Retirer des favoris" : "Ajouter aux favoris"}
      className={`grid size-9 place-items-center rounded-full border border-ink/15 bg-white transition-colors hover:text-brand ${
        actif ? "text-brand" : "text-ink"
      } ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-4"
        fill={actif ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden
      >
        <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
      </svg>
    </button>
  );
}
