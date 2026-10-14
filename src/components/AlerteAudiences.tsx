"use client";

import Link from "next/link";
import { useActionState } from "react";
import { inscrireNewsletter, type EtatNewsletter } from "@/app/actions";

const etatInitial: EtatNewsletter = { statut: "idle" };

const avantages = [
  "Les nouvelles audiences près de chez vous, chaque semaine",
  "Les résultats d'adjudication des ventes passées",
  "Nos conseils pour enchérir en toute sérénité",
];

const coche = (
  <svg
    viewBox="0 0 20 20"
    className="mt-0.5 size-4 shrink-0 text-brand"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    aria-hidden
  >
    <path d="M5 10.5l3 3 7-7" />
  </svg>
);

/** Encart compact d'inscription à la newsletter, à côté du calendrier des audiences. */
export function AlerteAudiences() {
  const [etat, action, enCours] = useActionState(inscrireNewsletter, etatInitial);
  const erreur = etat.statut === "erreur";

  return (
    <aside
      aria-labelledby="alerte-titre"
      className="flex flex-col rounded-2xl bg-white p-5 shadow-[0_8px_24px_-16px_rgb(0_0_0/0.25)] ring-1 ring-line/60 sm:p-7"
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand">
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="m4 7 8 6 8-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <h3 id="alerte-titre" className="mt-5 text-xl font-bold">
        Ne manquez aucune audience
      </h3>
      <ul className="mt-4 grid gap-2.5 text-sm text-muted">
        {avantages.map((a) => (
          <li key={a} className="flex gap-2">
            {coche}
            <span>{a}</span>
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-7">
        {etat.statut === "succes" ? (
          <div role="status" className="flex items-start gap-3 rounded-xl bg-brand-soft p-4">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand text-white">
              <svg
                viewBox="0 0 20 20"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                aria-hidden
              >
                <path d="M5 10.5l3 3 7-7" />
              </svg>
            </span>
            <p className="text-sm">
              <span className="font-display font-bold">Merci, c&apos;est noté !</span>
              <br />
              <span className="text-muted">
                Prochaines audiences envoyées à <span className="font-medium text-ink">{etat.email}</span>.
              </span>
            </p>
          </div>
        ) : (
          <form action={action} noValidate>
            <label htmlFor="alerte-email" className="mb-2 block font-display text-sm font-semibold">
              Votre adresse email
            </label>
            <div className="flex flex-col gap-3">
              <input
                id="alerte-email"
                type="email"
                name="email"
                required
                autoComplete="email"
                inputMode="email"
                placeholder="nom@exemple.fr"
                defaultValue={etat.email}
                aria-invalid={erreur || undefined}
                aria-describedby={erreur ? "alerte-erreur" : "alerte-aide"}
                className={`field h-12 text-base sm:text-sm ${erreur ? "border-red-500 focus:border-red-500 focus:ring-red-500/20" : ""}`}
              />
              <button
                type="submit"
                disabled={enCours}
                className="btn-primary h-12 w-full rounded-full disabled:cursor-wait disabled:opacity-70"
              >
                {enCours ? "Inscription…" : "M'alerter gratuitement"}
              </button>
            </div>
            {erreur ? (
              <p id="alerte-erreur" role="alert" className="mt-3 text-sm font-medium text-red-600">
                {etat.message}
              </p>
            ) : (
              <p id="alerte-aide" className="mt-3 text-center text-xs text-muted">
                Sans spam, désinscription en un clic.{" "}
                <Link href="/mentions-legales" className="underline underline-offset-2 hover:text-brand">
                  Données personnelles
                </Link>
              </p>
            )}
          </form>
        )}
      </div>
    </aside>
  );
}
