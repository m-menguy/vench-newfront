"use client";

import Link from "next/link";
import { useState } from "react";

export type TermeCourt = { terme: string; slug: string; definition: string };

const normaliser = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Termes essentiels par défaut ; la recherche porte sur tout le glossaire. */
export function GlossaireRecherche({ essentiels, tous }: { essentiels: TermeCourt[]; tous: TermeCourt[] }) {
  const [q, setQ] = useState("");
  const recherche = normaliser(q.trim());
  const liste = recherche
    ? tous
        .filter((t) => normaliser(t.terme).includes(recherche))
        .concat(
          tous.filter((t) => !normaliser(t.terme).includes(recherche) && normaliser(t.definition).includes(recherche)),
        )
    : essentiels;

  return (
    <div>
      <label className="relative block max-w-md">
        <span className="sr-only">Rechercher un terme</span>
        <svg
          viewBox="0 0 24 24"
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <circle cx="11" cy="11" r="6.5" />
          <path d="M20 20l-4-4" />
        </svg>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={`Rechercher parmi les ${tous.length} termes du glossaire`}
          className="field h-11 pl-9"
        />
      </label>
      <p className="mt-2 text-xs text-muted" aria-live="polite">
        {recherche
          ? `${liste.length} terme${liste.length > 1 ? "s" : ""} trouvé${liste.length > 1 ? "s" : ""}`
          : "Les termes les plus utiles pour suivre une vente"}
      </p>

      {liste.length === 0 ? (
        <p className="mt-5 rounded-xl border border-dashed border-line bg-white p-6 text-center text-sm text-muted">
          Aucun terme ne correspond. Essayez un autre mot, ou{" "}
          <Link href="/glossaire" className="font-semibold text-brand-dark hover:text-brand">
            parcourez le glossaire complet
          </Link>
          .
        </p>
      ) : (
        <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          {liste.slice(0, 18).map((t) => (
            <div key={t.slug} className="border-t border-line/70 pt-3">
              <dt>
                <Link href={`/glossaire#${t.slug}`} className="font-semibold hover:text-brand">
                  {t.terme}
                </Link>
              </dt>
              <dd className="mt-1 line-clamp-3 text-sm text-muted">{t.definition}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
