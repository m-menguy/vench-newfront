import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { resilierMonAbonnement } from "@/app/actions";
import { ChargementCompte, carteCompte, miettesResiliation, PageCompte } from "@/components/compte/PageCompte";
import { Icone } from "@/components/vente/Icone";
import { formatDateTexte } from "@/lib/format";
import { utilisateurConnecte } from "@/lib/session";

export const metadata: Metadata = {
  title: "Résilier mon abonnement",
  robots: { index: false, follow: false },
};

const motifs = [
  "J'ai acheté un bien",
  "Mon projet est abandonné ou en pause",
  "C'est trop cher pour moi",
  "Les informations ne me suffisent pas",
  "Une autre raison",
];

const prixMois = (prix: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(prix);

export default function ResilierPage() {
  return (
    <PageCompte miettes={miettesResiliation}>
      <h1 className="text-3xl font-bold">Résilier mon abonnement</h1>
      <p className="mt-2 text-sm text-muted">Vous pouvez arrêter à tout moment, sans frais. Vérifiez ce qui change, puis confirmez.</p>
      <Suspense fallback={<div className="mt-6"><ChargementCompte /></div>}>
        <Contenu />
      </Suspense>
    </PageCompte>
  );
}

async function Contenu() {
  const utilisateur = await utilisateurConnecte();
  if (!utilisateur?.abonnement) redirect("/resilier-abonnement");
  if (utilisateur.resilieLe) redirect("/mon-compte/abonnement/resilier/confirmation");

  const { abonnement: a, favoris, alertes } = utilisateur;
  const auMois = a.periodicite === "mois";
  const echeance = formatDateTexte(a.echeance);

  const consequences = [
    {
      icone: <path d="M17 6.5A7 7 0 1 0 17 17.5M4 10h9M4 14h9" />,
      texte: auMois
        ? `Aucun autre prélèvement : le ${echeance} n'est pas prélevé.`
        : `Aucun renouvellement : l'abonnement n'est pas reconduit le ${echeance}.`,
    },
    {
      icone: (
        <>
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </>
      ),
      texte: `Vous gardez tout l'accès jusqu'au ${echeance} inclus, la période déjà payée.`,
    },
    {
      icone: (
        <>
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </>
      ),
      texte:
        "Ensuite, les fiches affichent les informations accessibles sans abonnement : ville, mise à prix, date d'audience, tribunal et source de l'annonce.",
    },
    {
      icone: <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.2 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />,
      texte: `Vos ${favoris} favoris et vos ${alertes} alertes restent dans votre compte. Les e-mails d'alerte s'arrêtent et reprennent si vous vous réabonnez.`,
    },
  ];

  return (
    <>
      <section aria-labelledby="abonnement-actuel" className={`${carteCompte} mt-6 p-5 sm:p-6`}>
        <p id="abonnement-actuel" className="text-xs text-muted">
          Votre abonnement
        </p>
        <p className="mt-1 font-display text-xl font-bold">
          {a.formule} · {a.perimetre}
        </p>
        <p className="mt-2 text-sm text-ink/80">
          {auMois ? "Au mois" : "À l'année"}, sans engagement : {prixMois(a.prix)} par {auMois ? "mois" : "an"}. Souscrit le{" "}
          {formatDateTexte(a.souscritLe)}.
          <br />
          {auMois ? "Prochain prélèvement prévu le" : "Échéance le"} {echeance}.
        </p>
      </section>

      <section aria-labelledby="consequences" className="mt-8">
        <h2 id="consequences" className="font-bold">
          Si vous résiliez aujourd&apos;hui
        </h2>
        <ul className="mt-3 space-y-2.5 text-sm text-ink/80">
          {consequences.map((c) => (
            <li key={c.texte} className="flex gap-2.5">
              <Icone d={c.icone} className="mt-0.5 size-3.5 text-brand" />
              <span>{c.texte}</span>
            </li>
          ))}
        </ul>
      </section>

      <form action={resilierMonAbonnement} className="mt-8">
        <fieldset>
          <legend className="text-sm font-semibold">
            Pourquoi arrêtez-vous ? <span className="font-normal text-muted">(facultatif)</span>
          </legend>
          <div className="mt-3 space-y-2">
            {motifs.map((m) => (
              <label
                key={m}
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-line/70 bg-white px-4 py-3 text-sm transition-colors hover:border-brand/50 has-checked:border-brand has-checked:bg-brand-soft/50"
              >
                <input type="radio" name="motif" value={m} className="size-4 accent-brand" />
                {m}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button type="submit" className="btn-primary px-7 py-3">
            Résilier mon abonnement
          </button>
          <Link
            href="/mon-compte"
            className="btn border border-ink/20 bg-white px-7 py-3 text-ink hover:border-ink/40"
          >
            Garder mon abonnement
          </Link>
        </div>
      </form>

      <p className="mt-5 text-xs leading-relaxed text-muted">
        Vous recevez aussitôt une confirmation par e-mail, avec la date de fin.
        {a.alternative && (
          <>
            {" "}
            Payer moins plutôt qu&apos;arrêter ? {a.alternative.libelle} coûte{" "}
            {prixMois(a.alternative.prix)} par {auMois ? "mois" : "an"} :{" "}
            <Link href="/abonnement" className="font-semibold text-ink underline decoration-brand underline-offset-2 hover:text-brand">
              comparer les formules
            </Link>
            .
          </>
        )}
      </p>
    </>
  );
}
