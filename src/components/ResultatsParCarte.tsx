"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { CarteFrance, teinte } from "@/components/CarteFrance";
import { departements } from "@/data/referentiel";
import { formatDate, formatPrix, formatSurface } from "@/lib/format";

export type ResultatAdjuge = {
  id: number;
  slug: string;
  titre: string;
  type: string;
  ville: string;
  surface?: number;
  image?: string;
  dateVente: string;
  miseAPrix: number;
  prixAdjudication: number;
  tribunal: string;
  departementCode: string;
};

const parCode = new Map(departements.map((d) => [d.code, d]));
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? "s" : ""}`;
const adjugee = (n: number) => (n > 1 ? "adjugées" : "adjugée");

/** Résultats des ventes : carte des départements à gauche, liste filtrée par le département choisi à droite. */
export function ResultatsParCarte({
  resultats,
  departementInitial,
}: {
  resultats: ResultatAdjuge[];
  departementInitial?: string;
}) {
  const [code, setCode] = useState(departementInitial);
  const [survole, setSurvole] = useState<string>();

  const parDepartement: Record<string, number> = {};
  for (const r of resultats) parDepartement[r.departementCode] = (parDepartement[r.departementCode] ?? 0) + 1;

  const departement = code ? parCode.get(code) : undefined;
  const liste = code ? resultats.filter((r) => r.departementCode === code) : resultats;

  // Le département choisi est reflété dans l'URL (lien partageable), sans rechargement
  const choisir = (c: string | undefined) => {
    setCode(c);
    const url = new URL(window.location.href);
    if (c) url.searchParams.set("departement", c);
    else url.searchParams.delete("departement");
    window.history.replaceState(null, "", url);
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,440px)_1fr] lg:gap-8">
      {/* Carte */}
      <div className="rounded-2xl bg-white p-5 shadow-[0_8px_24px_-16px_rgb(0_0_0/0.25)] ring-1 ring-line/60 sm:p-6 lg:sticky lg:top-24">
        <CarteFrance
          ventesParDepartement={parDepartement}
          codeSelectionne={code}
          codeSurvole={survole}
          onZoom={() => choisir(undefined)}
          onSelection={(c) => choisir(c === code ? undefined : c)}
          qualificatif={adjugee}
        />
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted">
          {[
            { n: 0, label: "Aucune" },
            { n: 1, label: "1" },
            { n: 2, label: "2-3" },
            { n: 4, label: "4 et +" },
          ].map((l) => (
            <span key={l.n} className="flex items-center gap-1.5">
              <span className="size-3 rounded-sm" style={{ background: teinte(l.n) }} />
              {l.label}
            </span>
          ))}
          <span className="w-full text-center text-[10px] text-muted/70">
            Ventes adjugées · Fond de carte : IGN – Admin Express
          </span>
        </div>
      </div>

      {/* Liste */}
      <div className="min-w-0">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-xl font-bold">
            {departement ? `${departement.code} · ${departement.nom}` : "Toute la France"}
            <span className="ml-2 font-display text-sm font-semibold text-brand">
              {pluriel(liste.length, "vente")} {adjugee(liste.length)}
            </span>
          </h3>
          {departement ? (
            <div className="flex items-center gap-3">
              <Link
                href={`/departements/${departement.slug}`}
                className="text-sm font-semibold text-brand hover:underline"
              >
                Ventes à venir →
              </Link>
              <button
                type="button"
                onClick={() => choisir(undefined)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white py-1.5 pr-2.5 pl-3.5 font-display text-xs font-semibold ring-1 ring-line transition-colors hover:text-brand hover:ring-brand"
              >
                Toute la France <span aria-hidden>×</span>
              </button>
            </div>
          ) : (
            <p className="text-sm text-muted">Cliquez sur un département pour filtrer.</p>
          )}
        </div>

        {liste.length === 0 ? (
          <p className="rounded-2xl bg-white p-10 text-center text-muted ring-1 ring-line/60">
            Aucun résultat de vente enregistré pour {departement?.nom ?? "le moment"}.
          </p>
        ) : (
          <ul className="divide-y divide-line/70 overflow-hidden rounded-2xl bg-white shadow-[0_8px_24px_-16px_rgb(0_0_0/0.25)] ring-1 ring-line/60">
            {liste.map((v) => {
              const ecart = Math.round(((v.prixAdjudication - v.miseAPrix) / v.miseAPrix) * 100);
              return (
                <li
                  key={v.id}
                  onPointerEnter={() => setSurvole(v.departementCode)}
                  onPointerLeave={() => setSurvole(undefined)}
                  className="group relative flex gap-4 p-4 transition-colors hover:bg-brand-soft/50 sm:px-5"
                >
                  <span className="relative aspect-[4/3] w-24 shrink-0 self-start overflow-hidden rounded-xl bg-surface">
                    {v.image ? (
                      <Image src={v.image} alt="" fill sizes="96px" className="object-cover" />
                    ) : (
                      <Image src="/img/logo.svg" alt="" fill sizes="96px" className="object-contain p-4 opacity-25" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted">
                      {v.type} · Adjugé le {formatDate(v.dateVente)}
                    </p>
                    {/* Lien étiré : toute la ligne est cliquable */}
                    <Link
                      href={`/ventes/${v.slug}`}
                      className="mt-0.5 line-clamp-2 font-bold after:absolute after:inset-0 group-hover:text-brand sm:line-clamp-1"
                    >
                      {v.titre}
                    </Link>
                    <p className="mt-0.5 truncate text-sm text-muted">
                      {[v.ville, v.surface && formatSurface(v.surface), `TJ de ${v.tribunal}`]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-sm text-muted">{formatPrix(v.miseAPrix)}</span>
                      <svg
                        viewBox="0 0 24 24"
                        className="size-3.5 text-muted"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        aria-label="adjugé à"
                      >
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                      <span className="font-display text-lg font-bold text-brand">
                        {formatPrix(v.prixAdjudication)}
                      </span>
                      <span
                        className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-0.5 font-display text-xs font-bold text-brand"
                        title="Écart entre la mise à prix et le prix d'adjudication"
                      >
                        <svg
                          viewBox="0 0 20 20"
                          className="size-3"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          aria-hidden
                        >
                          <path d="M10 16V4M5 9l5-5 5 5" />
                        </svg>
                        {ecart} %
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
