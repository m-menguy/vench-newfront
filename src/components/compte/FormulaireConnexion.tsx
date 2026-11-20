"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";

import { seConnecter, seConnecterPro, type EtatConnexion } from "@/app/actions";

const libelle = "mb-1.5 block text-sm font-semibold";

export function FormulaireConnexion({
  suite,
  accesTest,
  espace = "abonne",
  noteTest = "Compte abonné Investisseur sur l'Essonne (91).",
}: {
  suite?: string;
  /** Compte de démonstration proposé en préproduction */
  accesTest?: { email: string; motDePasse: string };
  /** Espace à ouvrir : abonné (par défaut) ou professionnel */
  espace?: "abonne" | "pro";
  noteTest?: string;
}) {
  const form = useRef<HTMLFormElement>(null);
  const remplir = () => {
    const champs = form.current?.elements;
    if (!champs || !accesTest) return;
    (champs.namedItem("email") as HTMLInputElement).value = accesTest.email;
    (champs.namedItem("motDePasse") as HTMLInputElement).value =
      accesTest.motDePasse;
  };
  const [etat, action, enCours] = useActionState<EtatConnexion, FormData>(
    espace === "pro" ? seConnecterPro : seConnecter,
    { statut: "idle" },
  );
  const [visible, setVisible] = useState(false);

  return (
    <form ref={form} action={action} noValidate className="space-y-5">
      {suite && <input type="hidden" name="suite" value={suite} />}

      {etat.statut === "erreur" && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
        >
          {etat.message}
        </p>
      )}

      <div>
        <label htmlFor="connexion-email" className={libelle}>
          Adresse e-mail
        </label>
        <input
          id="connexion-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          defaultValue={etat.email}
          placeholder="vous@exemple.fr"
          className="field h-11"
        />
      </div>

      <div>
        <div className="mb-1.5 flex items-baseline justify-between gap-3">
          <label htmlFor="connexion-mdp" className="text-sm font-semibold">
            Mot de passe
          </label>
          <Link
            href="/contact"
            className="text-xs font-medium text-brand-dark hover:text-brand"
          >
            Mot de passe oublié ?
          </Link>
        </div>
        <div className="relative">
          <input
            id="connexion-mdp"
            name="motDePasse"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            required
            className="field h-11 pr-20"
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-pressed={visible}
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded px-2 py-1 text-xs font-semibold text-muted hover:text-ink"
          >
            {visible ? "Masquer" : "Afficher"}
          </button>
        </div>
      </div>

      <label className="flex items-center gap-2.5 text-sm text-ink/80">
        <input
          type="checkbox"
          name="rester"
          defaultChecked
          className="size-4 accent-brand"
        />
        Rester connecté sur cet appareil
      </label>

      <button
        type="submit"
        disabled={enCours}
        className="btn-primary h-11 w-full text-sm disabled:opacity-60"
      >
        {enCours ? "Connexion…" : "Se connecter"}
      </button>

      {accesTest && (
        <div className="rounded-lg border border-dashed border-ink/25 px-4 py-3 text-xs text-ink/75">
          <p className="font-semibold text-ink">Accès de test</p>
          <p className="mt-1">
            E-mail{" "}
            <code className="rounded bg-surface px-1 py-0.5">
              {accesTest.email}
            </code>{" "}
            · mot de passe{" "}
            <code className="rounded bg-surface px-1 py-0.5">
              {accesTest.motDePasse}
            </code>
          </p>
          <p className="mt-1 text-muted">{noteTest}</p>
          <button
            type="button"
            onClick={remplir}
            className="mt-2 font-semibold text-brand-dark underline underline-offset-2 hover:text-brand"
          >
            Remplir avec l&apos;accès de test
          </button>
        </div>
      )}
    </form>
  );
}
