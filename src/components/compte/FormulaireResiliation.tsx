"use client";

import { useActionState } from "react";

import { demanderResiliation, type EtatResiliation } from "@/app/actions";

const etatInitial: EtatResiliation = { statut: "idle" };

const libelle = "mb-1.5 block text-sm font-semibold";
const erreurTexte = "mt-1.5 text-xs text-red-700";

export function FormulaireResiliation() {
  const [etat, action, enCours] = useActionState(demanderResiliation, etatInitial);
  const { erreurs, valeurs } = etat;

  if (etat.statut === "succes") {
    return (
      <div role="status">
        <p className="font-display text-lg font-bold">Demande de résiliation enregistrée</p>
        <p className="mt-2 text-sm text-ink/80">
          Si un abonnement est rattaché à <span className="font-semibold text-ink">{valeurs?.email}</span>, vous recevez
          dans quelques minutes un e-mail qui confirme la résiliation et indique sa date de fin.
        </p>
        <p className="mt-3 text-xs text-muted">Rien reçu ? Vérifiez vos courriers indésirables, ou écrivez-nous depuis la page Contact.</p>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="space-y-5">
      <div>
        <label htmlFor="resiliation-email" className={libelle}>
          Adresse e-mail du compte
        </label>
        <input
          id="resiliation-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder="vous@exemple.fr"
          defaultValue={valeurs?.email}
          aria-invalid={!!erreurs?.email || undefined}
          aria-describedby={erreurs?.email ? "resiliation-email-erreur" : undefined}
          className="field"
        />
        {erreurs?.email && (
          <p id="resiliation-email-erreur" className={erreurTexte}>
            {erreurs.email}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="resiliation-nom" className={libelle}>
          Nom et prénom, ou société
        </label>
        <input
          id="resiliation-nom"
          name="nom"
          required
          autoComplete="name"
          defaultValue={valeurs?.nom}
          aria-invalid={!!erreurs?.nom || undefined}
          aria-describedby={erreurs?.nom ? "resiliation-nom-erreur" : undefined}
          className="field"
        />
        {erreurs?.nom && (
          <p id="resiliation-nom-erreur" className={erreurTexte}>
            {erreurs.nom}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="resiliation-reference" className={libelle}>
          Référence de l&apos;abonnement <span className="font-normal text-muted">(facultatif)</span>
        </label>
        <input
          id="resiliation-reference"
          name="reference"
          defaultValue={valeurs?.reference}
          aria-describedby="resiliation-reference-aide"
          className="field"
        />
        <p id="resiliation-reference-aide" className="mt-1.5 text-xs text-muted">
          Elle figure sur vos factures. Elle aide si vous avez plusieurs comptes.
        </p>
      </div>

      <ul className="space-y-1.5 rounded-lg bg-[#f3efea] px-4 py-3.5 text-xs text-ink/80">
        <li>
          <strong className="text-ink">Au mois</strong> : l&apos;arrêt prend effet à la fin du mois déjà payé.
        </li>
        <li>
          <strong className="text-ink">À l&apos;année</strong> : l&apos;abonnement n&apos;est pas renouvelé ; vous gardez
          l&apos;accès jusqu&apos;à son échéance.
        </li>
        <li>
          <strong className="text-ink">Pass 1 annonce</strong> : rien à résilier, il ne se renouvelle jamais.
        </li>
      </ul>

      <button type="submit" disabled={enCours} className="btn-primary px-7 py-3 disabled:opacity-60">
        {enCours ? "Envoi…" : "Résilier mon abonnement"}
      </button>
    </form>
  );
}
