"use client";

import Link from "next/link";
import { useActionState } from "react";
import { inscrireNewsletter, type EtatNewsletter } from "@/app/actions";

const etatInitial: EtatNewsletter = { statut: "idle" };

const avantages = [
  "Les nouvelles ventes judiciaires près de chez vous",
  "Nos conseils pour acheter aux enchères en toute sérénité",
  "Les actus et résultats d'adjudication du marché",
];

export function Newsletter() {
  const [etat, action, enCours] = useActionState(inscrireNewsletter, etatInitial);
  const erreur = etat.statut === "erreur";

  return (
    <section
      className="relative overflow-hidden bg-gradient-to-b from-white via-brand-soft/70 to-white py-20"
      aria-labelledby="newsletter-titre"
    >
      <div className="container-site">
        <div className="reveal grid items-center gap-10 rounded-3xl border border-line/70 bg-white p-6 shadow-[0_8px_24px_-16px_rgb(0_0_0/0.2)] sm:p-10 lg:grid-cols-[1fr_minmax(0,440px)] lg:gap-14">
          <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:items-start sm:text-left">
            <div className="flex size-18 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand shadow-[0_8px_24px_-8px_rgb(239_125_0/0.35)] ring-4 ring-white">
              <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                <rect x="3" y="5" width="18" height="14" rx="2.5" />
                <path d="m4 7 8 6 8-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <p className="mb-2 font-display text-sm font-semibold tracking-widest text-brand uppercase">Newsletter</p>
              <h2 id="newsletter-titre" className="section-title">
                Ne manquez plus aucune vente aux enchères
              </h2>
              <ul className="mt-5 grid gap-2 text-left text-sm text-muted">
                {avantages.map((a) => (
                  <li key={a} className="flex gap-2">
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
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="w-full">
            {etat.statut === "succes" ? (
              <div role="status" className="flex items-start gap-4 rounded-2xl bg-brand-soft p-5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                  <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
                    <path d="M5 10.5l3 3 7-7" />
                  </svg>
                </span>
                <p>
                  <span className="font-display font-bold">Merci, c&apos;est noté !</span>
                  <br />
                  <span className="text-sm text-muted">
                    Vous recevrez nos prochaines actus à <span className="font-medium text-ink">{etat.email}</span>.
                  </span>
                </p>
              </div>
            ) : (
              <form action={action} noValidate className="rounded-2xl bg-surface p-5 sm:p-6">
                <label htmlFor="newsletter-email" className="mb-2 block font-display text-sm font-semibold">
                  Votre adresse email
                </label>
                <div className="flex flex-col gap-3">
                  <input
                    id="newsletter-email"
                    type="email"
                    name="email"
                    required
                    autoComplete="email"
                    inputMode="email"
                    placeholder="nom@exemple.fr"
                    defaultValue={etat.email}
                    aria-invalid={erreur || undefined}
                    aria-describedby={erreur ? "newsletter-erreur" : "newsletter-aide"}
                    className={`field h-12 text-base sm:text-sm ${erreur ? "border-red-500 focus:border-red-500 focus:ring-red-500/20" : ""}`}
                  />
                  <button
                    type="submit"
                    disabled={enCours}
                    className="btn-primary h-12 w-full rounded-full disabled:cursor-wait disabled:opacity-70"
                  >
                    {enCours ? "Inscription…" : "Je m'abonne gratuitement"}
                    {!enCours && (
                      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    )}
                  </button>
                </div>
                {erreur ? (
                  <p id="newsletter-erreur" role="alert" className="mt-3 text-sm font-medium text-red-600">
                    {etat.message}
                  </p>
                ) : (
                  <p id="newsletter-aide" className="mt-3 text-center text-xs text-muted">
                    Sans spam, désinscription en un clic.{" "}
                    <Link href="/mentions-legales" className="underline underline-offset-2 hover:text-brand">
                      Données personnelles
                    </Link>
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
