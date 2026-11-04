import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { annulerResiliation } from "@/app/actions";
import { ChargementCompte, carteCompte, miettesResiliation, PageCompte } from "@/components/compte/PageCompte";
import { formatDateHeure, formatDateTexte } from "@/lib/format";
import { utilisateurConnecte } from "@/lib/session";

export const metadata: Metadata = {
  title: "Abonnement résilié",
  robots: { index: false, follow: false },
};

export default function ConfirmationResiliationPage() {
  return (
    <PageCompte miettes={miettesResiliation}>
      <span className="flex size-9 items-center justify-center rounded-full bg-brand-soft text-brand ring-1 ring-brand/20">
        <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
          <path d="M5 10.5l3 3 7-7" />
        </svg>
      </span>
      <h1 className="mt-4 text-3xl font-bold">Votre abonnement est résilié</h1>
      <Suspense fallback={<div className="mt-6"><ChargementCompte /></div>}>
        <Contenu />
      </Suspense>
    </PageCompte>
  );
}

async function Contenu() {
  const utilisateur = await utilisateurConnecte();
  if (!utilisateur?.abonnement) redirect("/mon-compte");
  if (!utilisateur.resilieLe) redirect("/mon-compte/abonnement/resilier");

  const { abonnement: a } = utilisateur;
  const echeance = formatDateTexte(a.echeance);
  const finCourte = echeance.replace(/\s\d{4}$/, "");

  const lignes = [
    { libelle: "Abonnement", valeur: `${a.formule} · ${a.perimetre}, ${a.periodicite === "mois" ? "au mois" : "à l'année"}` },
    { libelle: "Résilié le", valeur: formatDateHeure(utilisateur.resilieLe) },
    { libelle: "Accès complet jusqu'au", valeur: `${echeance} inclus` },
    { libelle: "Confirmation envoyée à", valeur: utilisateur.email },
  ];

  return (
    <>
      <p className="mt-2 text-sm text-ink/80">
        Il prend fin le {echeance}. Aucun autre prélèvement ne sera fait.
      </p>

      <dl className={`${carteCompte} mt-6 divide-y divide-line/70 text-sm`}>
        {lignes.map((l) => (
          <div key={l.libelle} className="grid gap-1 px-5 py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-4 sm:px-6">
            <dt className="text-xs text-muted sm:text-sm">{l.libelle}</dt>
            <dd className="font-semibold">{l.valeur}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-6 text-sm text-ink/80">
        Vos favoris et vos alertes restent dans votre compte. Les e-mails d&apos;alerte s&apos;arrêtent le {finCourte} et
        reprennent si vous vous réabonnez.
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
        <Link href="/mon-compte" className="btn-primary px-7 py-3">
          Revenir à mon espace
        </Link>
        <form action={annulerResiliation}>
          <button type="submit" className="text-sm font-semibold text-brand-dark hover:text-brand hover:underline">
            Annuler la résiliation
          </button>
        </form>
      </div>

      <p className="mt-5 text-xs text-muted">
        Vous pouvez annuler la résiliation jusqu&apos;au {finCourte}, en un clic, depuis Mon espace.
      </p>
    </>
  );
}
