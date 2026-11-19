"use client";

import Link from "next/link";
import { useState } from "react";

import {
  economieAnnuelle,
  formatEuros,
  prixFormule,
  PRIX_PASS_RESULTAT,
  reductionAnnuelleMax,
  type IdFormule,
  type Rythme,
  type Zone,
} from "@/lib/offres";

const zones: { id: Zone; titre: string; note: string }[] = [
  { id: "departement", titre: "1 département", note: "Le département de votre choix" },
  { id: "france", titre: "France entière", note: "Tous les départements, toutes vos recherches" },
];

// Ce que comprend chaque formule (Essentiel, Investisseur)
const contenu: [string, boolean, boolean][] = [
  ["Toutes les ventes à venir de votre zone, avec alertes", true, true],
  ["Adresse exacte, documents de la vente et coordonnées de l'avocat", true, true],
  ["Commissaire de justice qui organise la visite, et son téléphone", true, true],
  ["Plan cadastral et informations PLU", true, true],
  ["Calcul des frais d'adjudication", true, true],
  ["Statistiques de chaque annonce", true, true],
  ["Résultats d'adjudication : prix obtenus, surenchères, carences", false, true],
  ["Historique des prix de votre zone", false, true],
];

// TODO : brancher le tunnel de souscription (formule, zone et rythme sont passés en paramètres)
const lienChoisir = (formule: string, zone?: Zone, rythme?: Rythme) =>
  `/mon-compte?formule=${formule}${zone ? `&zone=${zone}` : ""}${rythme ? `&rythme=${rythme}` : ""}`;

const coche = (
  <svg
    viewBox="0 0 24 24"
    className="mx-auto size-4 text-brand"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    aria-label="Inclus"
  >
    <path d="M5 12.5l4 4 10-10" />
  </svg>
);
const tiret = (
  <span className="text-ink/30" aria-label="Non inclus">
    —
  </span>
);

function Prix({ formule, zone, rythme }: { formule: IdFormule; zone: Zone; rythme: Rythme }) {
  const montant = prixFormule(formule, zone, rythme);
  return (
    <div>
      <p className="text-xl font-bold whitespace-nowrap">
        {formatEuros(montant)}
        <span className="text-sm font-normal text-muted"> /{rythme === "mois" ? "mois" : "an"}</span>
      </p>
      {rythme === "mois" ? (
        <p className="text-[11px] text-muted">sans engagement</p>
      ) : (
        <p className="text-[11px] font-semibold text-brand-dark">
          {formatEuros(economieAnnuelle(formule, zone))} d&apos;économie
        </p>
      )}
    </div>
  );
}

const boutonChoisir = (accent: boolean) =>
  `shrink-0 rounded-md px-3.5 py-2 text-sm font-semibold transition-colors ${
    accent
      ? "bg-brand text-white hover:bg-brand-dark"
      : "border border-ink/25 bg-white hover:border-brand hover:text-brand"
  }`;

/** Tableau des formules (Essentiel / Investisseur × département / France), au mois ou à l'année, puis le Pass. */
export function GrilleFormules() {
  const [rythme, setRythme] = useState<Rythme>("mois");

  return (
    <div>
      {/* Mensuel / annuel */}
      <fieldset className="flex justify-center">
        <legend className="sr-only">Rythme de paiement</legend>
        <div className="inline-flex gap-1 rounded-xl border border-line bg-white p-1">
          {(
            [
              { id: "mois", titre: "Mensuel", note: "sans engagement" },
              { id: "annee", titre: "Annuel", note: `jusqu'à ${reductionAnnuelleMax} % moins cher` },
            ] as const
          ).map((r) => (
            <label
              key={r.id}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-4 py-2 transition-colors has-checked:bg-brand-soft has-focus-visible:ring-2 has-focus-visible:ring-brand"
            >
              <input
                type="radio"
                name="rythme"
                value={r.id}
                checked={rythme === r.id}
                onChange={() => setRythme(r.id)}
                className="size-4 accent-brand"
              />
              <span className="leading-tight">
                <span className="block text-sm font-semibold">{r.titre}</span>
                <span className="text-[11px] text-muted">{r.note}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Formules */}
      <div className="mt-6 overflow-x-auto rounded-2xl border border-line/70 bg-white">
        {/* Mobile : une carte par formule, les zones l'une sous l'autre */}
        <div className="divide-y divide-line/70 sm:hidden">
          {(
            [
              { id: "essentiel", titre: "Essentiel", note: "Les ventes à venir", accent: false },
              { id: "investisseur", titre: "Investisseur", note: "Les ventes + les résultats", accent: true },
            ] as const
          ).map((f) => (
            <div key={f.id} className={`p-5 ${f.accent ? "bg-brand-soft" : ""}`}>
              {f.accent && (
                <span className="mb-2 inline-block rounded-md bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">
                  Le plus choisi
                </span>
              )}
              <p className={`text-base font-bold ${f.accent ? "" : "text-brand-dark"}`}>{f.titre}</p>
              <p className="text-xs text-muted">{f.note}</p>
              <ul className="mt-4 space-y-2">
                {zones.map((z) => (
                  <li
                    key={z.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-line/70 bg-white px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{z.titre}</p>
                      <Prix formule={f.id} zone={z.id} rythme={rythme} />
                    </div>
                    <Link href={lienChoisir(f.id, z.id, rythme)} className={boutonChoisir(f.accent)}>
                      Choisir
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <table className="hidden w-full min-w-[40rem] border-collapse text-left sm:table">
          <caption className="sr-only">Prix des formules par zone</caption>
          <thead>
            <tr>
              <td className="w-[38%]" />
              <th scope="col" className="px-5 pt-5 pb-3 align-bottom">
                <span className="block text-base font-bold text-brand-dark">Essentiel</span>
                <span className="text-xs font-normal text-muted">Les ventes à venir</span>
              </th>
              <th scope="col" className="relative bg-brand-soft px-5 pt-5 pb-3 align-bottom">
                <span className="mb-2 inline-block rounded-md bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">
                  Le plus choisi
                </span>
                <span className="block text-base font-bold">Investisseur</span>
                <span className="block text-xs font-normal text-muted">Les ventes + les résultats</span>
                <span className="text-[11px] font-semibold text-brand-dark">Choisi par 2 abonnés sur 3</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {zones.map((z) => (
              <tr key={z.id} className="border-t border-line/70">
                <th scope="row" className="px-5 py-4 font-normal">
                  <span className="block font-bold">{z.titre}</span>
                  <span className="text-xs text-muted">{z.note}</span>
                </th>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-between gap-3">
                    <Prix formule="essentiel" zone={z.id} rythme={rythme} />
                    <Link href={lienChoisir("essentiel", z.id, rythme)} className={boutonChoisir(false)}>
                      Choisir
                    </Link>
                  </div>
                </td>
                <td className="bg-brand-soft px-5 py-4">
                  <div className="flex items-center justify-between gap-3">
                    <Prix formule="investisseur" zone={z.id} rythme={rythme} />
                    <Link href={lienChoisir("investisseur", z.id, rythme)} className={boutonChoisir(true)}>
                      Choisir
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <details className="group border-t border-line/70">
          <summary className="flex cursor-pointer list-none items-center justify-center gap-1.5 py-3 text-sm font-semibold text-brand-dark hover:text-brand [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">Voir le détail de ce qui est compris</span>
            <span className="hidden group-open:inline">Masquer le détail</span>
            <svg
              viewBox="0 0 24 24"
              className="size-4 transition-transform group-open:rotate-180"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </summary>
          <table className="w-full text-sm">
            <caption className="sr-only">Contenu des formules</caption>
            <thead className="sm:hidden">
              <tr className="border-t border-line/50 text-xs">
                <td />
                <th scope="col" className="px-2 py-2.5 font-semibold text-brand-dark">
                  Essentiel
                </th>
                <th scope="col" className="bg-brand-soft px-2 py-2.5 font-semibold">
                  Investisseur
                </th>
              </tr>
            </thead>
            <tbody>
              {contenu.map(([libelle, essentiel, investisseur]) => (
                <tr key={libelle} className="border-t border-line/50">
                  <th scope="row" className="px-4 py-2.5 text-left font-normal text-ink/80 sm:w-[38%] sm:px-5">
                    {libelle}
                  </th>
                  <td className="w-20 px-2 py-2.5 text-center sm:w-auto sm:px-5">{essentiel ? coche : tiret}</td>
                  <td className="w-24 bg-brand-soft px-2 py-2.5 text-center sm:w-auto sm:px-5">
                    {investisseur ? coche : tiret}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </div>

      {/* Pass */}
      <div className="mt-4 grid items-center gap-4 rounded-2xl border border-line/70 bg-[#f1ede8] p-5 md:grid-cols-[38%_1fr_1fr]">
        <div>
          <p className="text-xs text-muted">Sans abonnement</p>
          <p className="font-bold">Pass 1 annonce</p>
          <p className="text-xs text-muted">Pour tester Vench sur une vente, sans renouvellement.</p>
        </div>
        {[
          { prix: prixFormule("pass", "departement", "mois"), note: "Toute la fiche de ce seul bien", formule: "pass" },
          { prix: PRIX_PASS_RESULTAT, note: "La fiche, puis le résultat de la vente", formule: "pass-resultat" },
        ].map((p) => (
          <div key={p.formule} className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3">
            <div>
              <p className="text-xl font-bold">
                {formatEuros(p.prix)}{" "}
                <span className="text-xs font-normal whitespace-nowrap text-muted">une seule fois</span>
              </p>
              <p className="text-[11px] text-muted">{p.note}</p>
            </div>
            <Link href={lienChoisir(p.formule)} className={boutonChoisir(false)}>
              Choisir
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
