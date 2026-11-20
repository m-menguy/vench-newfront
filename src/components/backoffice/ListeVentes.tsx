"use client";

import Link from "next/link";
import { useState } from "react";

export type LigneVente = {
  id: number;
  slug: string;
  /** JJ/MM/AAAA */
  date: string;
  heure: string;
  titre: string;
  adresse: string;
  tribunal: string;
  miseAPrix: string;
  adjudication?: string;
};

const normaliser = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

const casse = (t: string) =>
  /\b\p{Lu}{3,}\b/u.test(t) ? t.charAt(0) + t.slice(1).toLowerCase() : t;

/** Liste des ventes du back office : recherche (date, référence, adresse) et bascule en cours / passées. */
export function ListeVentesBackOffice({
  enCours,
  passees,
}: {
  enCours: LigneVente[];
  passees: LigneVente[];
}) {
  const [periode, setPeriode] = useState<"en-cours" | "passees">("en-cours");
  const [recherche, setRecherche] = useState("");
  const q = normaliser(recherche.trim());
  const lignes = (periode === "en-cours" ? enCours : passees).filter(
    (l) =>
      !q ||
      normaliser(
        `${l.date} ${l.id} ${l.titre} ${l.adresse} ${l.tribunal}`,
      ).includes(q),
  );

  return (
    <div className="mt-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:max-w-md">
          <span className="sr-only">Rechercher une vente</span>
          <input
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher par date, référence, adresse…"
            className="field pr-10"
          />
          <svg
            viewBox="0 0 24 24"
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" />
          </svg>
        </label>

        <div
          className="flex self-start rounded-lg bg-surface p-0.5 sm:self-auto"
          role="group"
          aria-label="Période"
        >
          {(
            [
              ["en-cours", "En cours", enCours.length],
              ["passees", "Passées", passees.length],
            ] as const
          ).map(([id, label, n]) => (
            <button
              key={id}
              type="button"
              aria-pressed={periode === id}
              onClick={() => setPeriode(id)}
              className={`flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
                periode === id
                  ? "bg-white text-ink shadow-sm"
                  : "text-ink/60 hover:text-ink"
              }`}
            >
              {label}
              <span
                className={`text-xs ${periode === id ? "text-brand-dark" : "text-muted"}`}
              >
                {n}
              </span>
            </button>
          ))}
        </div>
      </div>

      {lignes.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-line bg-white p-8 text-center text-sm text-muted">
          Aucune vente {periode === "en-cours" ? "en cours" : "passée"} ne
          correspond à votre recherche.
        </p>
      ) : (
        <div className="relative mt-6 overflow-x-auto rounded-2xl border border-line/70 bg-white">
          <table className="w-full min-w-[46rem] text-left text-sm">
            <thead className="border-b border-line/70 text-xs text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Audience
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Référence
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Bien
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Tribunal
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  {periode === "en-cours" ? "Mise à prix" : "Adjugé"}
                </th>
                <th scope="col" className="px-4 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {lignes.map((l) => (
                <tr key={l.id} className="transition-colors hover:bg-[#faf8f6]">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="font-semibold">{l.date}</span>
                    <span className="block text-xs text-muted">{l.heure}</span>
                  </td>
                  <td className="px-4 py-3 text-ink/80 tabular-nums">{l.id}</td>
                  <td className="px-4 py-3">
                    <span className="font-medium">{casse(l.titre)}</span>
                    <span className="block text-xs text-muted">
                      {l.adresse}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-ink/80">{l.tribunal}</td>
                  <td className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                    {periode === "en-cours"
                      ? l.miseAPrix
                      : (l.adjudication ?? (
                          <span className="font-normal text-muted">—</span>
                        ))}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <Link
                      href={`/ventes/${l.slug}`}
                      className="text-sm font-semibold text-brand-dark hover:text-brand"
                    >
                      Voir la fiche
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
