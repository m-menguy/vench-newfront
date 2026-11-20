"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { publierResultat, type EtatResultat } from "@/app/actions";
import {
  boutonPrincipal,
  boutonSecondaire,
  carte,
} from "@/components/backoffice/ui";

const issues = [
  {
    id: "adjugee",
    label: "Adjugée",
    aide: "Un prix d'adjudication a été prononcé.",
  },
  {
    id: "reportee",
    label: "Vente reportée",
    aide: "L'audience est renvoyée à une autre date.",
  },
  {
    id: "non-requise",
    label: "Vente non requise",
    aide: "Le créancier n'a pas requis la vente.",
  },
  {
    id: "carence",
    label: "Carence d'enchères",
    aide: "Aucune enchère n'a été portée.",
  },
] as const;

const nombre = new Intl.NumberFormat("fr-FR");
const fois = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });

/** Saisie de l'issue de l'audience, avec l'aperçu de ce que verront les visiteurs. */
export function FormulaireResultat({
  annonce,
  miseAPrix,
  resume,
}: {
  annonce: number;
  miseAPrix: number;
  /** « Local commercial · Sainte-Foy-la-Grande · audience du 13/11/2026 » */
  resume: string;
}) {
  const [etat, action, enCours] = useActionState<EtatResultat, FormData>(
    publierResultat,
    { statut: "idle" },
  );
  const [issue, setIssue] = useState<(typeof issues)[number]["id"]>("adjugee");
  const [saisie, setSaisie] = useState("");
  const prix = Number(saisie.replace(/\D/g, "")) || 0;
  const libelle =
    issue === "adjugee"
      ? `Adjugée ${prix ? `${nombre.format(prix)} €` : "… €"}`
      : issues.find((i) => i.id === issue)!.label;

  return (
    <form action={action} className={`${carte} p-5 sm:p-6`}>
      <input type="hidden" name="annonce" value={annonce} />
      <fieldset>
        <legend className="text-sm font-semibold">
          Issue de l&apos;audience
        </legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {issues.map((i) => (
            <label
              key={i.id}
              className={`flex cursor-pointer gap-2.5 rounded-lg border p-3 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-brand/30 ${
                issue === i.id
                  ? "border-ink ring-1 ring-ink"
                  : "border-line hover:border-ink/40"
              }`}
            >
              <input
                type="radio"
                name="issue"
                value={i.id}
                checked={issue === i.id}
                onChange={() => setIssue(i.id)}
                className="mt-0.5 size-4 accent-ink"
              />
              <span>
                <span className="block text-sm font-semibold">{i.label}</span>
                <span className="block text-xs text-muted">{i.aide}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {issue === "adjugee" && (
        <div className="mt-6">
          <label htmlFor="prix" className="text-sm font-semibold">
            Prix d&apos;adjudication
          </label>
          <p className="text-xs text-muted">
            Montant prononcé à l&apos;audience, hors frais.
          </p>
          <div className="relative mt-2 max-w-xs">
            <input
              id="prix"
              name="prix"
              inputMode="numeric"
              value={saisie}
              onChange={(e) => {
                const n = Number(e.target.value.replace(/\D/g, ""));
                setSaisie(n ? nombre.format(n) : "");
              }}
              className="field pr-9"
              autoFocus
            />
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted">
              €
            </span>
          </div>
          {prix > 0 && (
            <p className="mt-1.5 text-xs text-muted">
              Soit {fois.format(prix / miseAPrix)} fois la mise à prix de{" "}
              {nombre.format(miseAPrix)} €.
            </p>
          )}
        </div>
      )}

      <div className="mt-6 rounded-lg bg-surface p-4">
        <p className="text-xs font-semibold text-ink/80">
          Ce que verront les visiteurs
        </p>
        <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
          <span
            className={`rounded px-2 py-0.5 font-semibold ${
              issue === "adjugee"
                ? "bg-emerald-50 text-emerald-800"
                : "bg-white text-ink/70"
            }`}
          >
            {libelle}
          </span>
          {resume}
        </p>
      </div>

      {etat.statut === "erreur" && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {etat.message}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={enCours || (issue === "adjugee" && !prix)}
          className={boutonPrincipal}
        >
          {enCours ? "Publication…" : "Publier le résultat"}
        </button>
        <Link
          href={`/espace-professionnel/annonces/${annonce}`}
          className={boutonSecondaire}
        >
          Annuler
        </Link>
      </div>
    </form>
  );
}
