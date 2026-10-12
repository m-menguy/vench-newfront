"use client";

import Link from "next/link";
import { useId, useState } from "react";

import { Carrousel } from "@/components/Carrousel";

type Onglet = {
  cle: string;
  label: string;
  cartes: React.ReactNode[];
  lien: { href: string; label: string };
};

/** Bascule « À venir / Adjugées cette semaine » de la sélection de la semaine. */
export function OngletsSelection({ onglets }: { onglets: Onglet[] }) {
  const visibles = onglets.filter((o) => o.cartes.length > 0);
  const [actif, setActif] = useState(visibles[0]?.cle);
  const id = useId();
  const courant = visibles.find((o) => o.cle === actif) ?? visibles[0];
  if (!courant) return null;

  return (
    <>
      <div className="mb-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
        {visibles.length > 1 ? (
          <div role="tablist" aria-label="Sélection de la semaine" className="inline-flex rounded-full bg-white p-1 shadow-sm ring-1 ring-line/70">
            {visibles.map((o) => (
              <button
                key={o.cle}
                type="button"
                role="tab"
                id={`${id}-${o.cle}`}
                aria-selected={o.cle === courant.cle}
                aria-controls={`${id}-panneau`}
                onClick={() => setActif(o.cle)}
                className={`flex items-center gap-2 rounded-full px-4 py-2 font-display text-sm font-semibold whitespace-nowrap transition-colors ${
                  o.cle === courant.cle ? "bg-brand text-white shadow" : "text-ink hover:text-brand"
                }`}
              >
                {o.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-xs ${o.cle === courant.cle ? "bg-white/25" : "bg-surface text-muted"}`}
                >
                  {o.cartes.length}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <span />
        )}
        <Link href={courant.lien.href} className="btn-outline shrink-0 rounded-full bg-white">
          {courant.lien.label}
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
      </div>

      <div role="tabpanel" id={`${id}-panneau`} aria-labelledby={`${id}-${courant.cle}`}>
        {/* La clé remonte le carrousel à chaque changement d'onglet (position et progression remises à zéro) */}
        <Carrousel key={courant.cle} label={courant.label}>
          {courant.cartes}
        </Carrousel>
      </div>
    </>
  );
}
