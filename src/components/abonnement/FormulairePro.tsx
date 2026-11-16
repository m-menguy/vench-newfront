"use client";

import Link from "next/link";
import { useActionState } from "react";

import { envoyerDemandePro, type EtatDemandePro } from "@/app/actions";

const profils = ["Avocat", "Notaire", "Commissaire de justice", "Investisseur", "Marchand de biens", "Autre"];
const libelle = "mb-1.5 block text-xs font-semibold";
const erreur = "mt-1 text-xs text-red-700";

export function FormulairePro() {
  const [etat, action, enCours] = useActionState<EtatDemandePro, FormData>(envoyerDemandePro, { statut: "idle" });
  const e = etat.erreurs ?? {};
  const v = etat.valeurs;

  if (etat.statut === "succes") {
    return (
      <div role="status" className="rounded-2xl border border-line/70 bg-white p-8 text-center">
        <p className="text-lg font-bold">Merci, votre demande est bien envoyée</p>
        <p className="mt-2 text-sm text-muted">L&apos;équipe Vench vous répond par e-mail à {v?.email}.</p>
      </div>
    );
  }

  const champ = (nom: keyof NonNullable<EtatDemandePro["erreurs"]>) => `field h-10 ${e[nom] ? "border-red-400" : ""}`;

  return (
    <form action={action} noValidate className="rounded-2xl border border-line/70 bg-white p-6 sm:p-7">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="pro-nom" className={libelle}>
            Nom
          </label>
          <input
            id="pro-nom"
            name="nom"
            autoComplete="name"
            defaultValue={v?.nom}
            aria-invalid={!!e.nom || undefined}
            className={champ("nom")}
          />
          {e.nom && <p className={erreur}>{e.nom}</p>}
        </div>
        <div>
          <label htmlFor="pro-societe" className={libelle}>
            Cabinet ou société
          </label>
          <input
            id="pro-societe"
            name="societe"
            autoComplete="organization"
            defaultValue={v?.societe}
            className="field h-10"
          />
        </div>
        <div>
          <label htmlFor="pro-email" className={libelle}>
            E-mail
          </label>
          <input
            id="pro-email"
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={v?.email}
            aria-invalid={!!e.email || undefined}
            className={champ("email")}
          />
          {e.email && <p className={erreur}>{e.email}</p>}
        </div>
      </div>
      <div className="mt-4 sm:w-1/3">
        <label htmlFor="pro-profil" className={libelle}>
          Vous êtes
        </label>
        <select id="pro-profil" name="profil" defaultValue={v?.profil ?? "Avocat"} className="field h-10">
          {profils.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </div>
      <div className="mt-4">
        <label htmlFor="pro-demande" className={libelle}>
          Votre demande
        </label>
        <textarea
          id="pro-demande"
          name="demande"
          rows={4}
          defaultValue={v?.demande}
          aria-invalid={!!e.demande || undefined}
          className={`field ${e.demande ? "border-red-400" : ""}`}
        />
        {e.demande && <p className={erreur}>{e.demande}</p>}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-xs text-xs text-muted">
          Vos données servent uniquement à vous répondre.{" "}
          <Link href="/mentions-legales" className="underline underline-offset-2 hover:text-ink">
            Politique de confidentialité
          </Link>
        </p>
        <button type="submit" disabled={enCours} className="btn-primary px-6 disabled:opacity-60">
          {enCours ? "Envoi…" : "Envoyer la demande"}
        </button>
      </div>
    </form>
  );
}
