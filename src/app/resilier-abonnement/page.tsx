import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { carteCompte, PageCompte } from "@/components/compte/PageCompte";
import { FormulaireResiliation } from "@/components/compte/FormulaireResiliation";
import { construireMetadata } from "@/lib/seo";
import { utilisateurConnecte } from "@/lib/session";

export const metadata = construireMetadata({
  titre: "Résilier un abonnement",
  description:
    "Résiliez votre abonnement Vench en ligne, sans vous connecter : indiquez l'adresse e-mail de votre compte et recevez la confirmation avec la date de fin.",
  chemin: "/resilier-abonnement",
});

export default function ResilierAbonnementPage() {
  return (
    <PageCompte>
      <Suspense>
        <RedirigerSiConnecte />
      </Suspense>
      <h1 className="text-3xl font-bold">Résilier un abonnement</h1>
      <p className="mt-2 text-sm text-muted">
        Pas besoin de vous connecter. Indiquez l&apos;adresse e-mail de votre compte Vench : nous retrouvons votre
        abonnement et vous envoyons la confirmation de résiliation, avec sa date de fin.
      </p>

      <div className={`${carteCompte} mt-6 p-5 sm:p-6`}>
        <FormulaireResiliation />
      </div>

      <p className="mt-5 text-xs text-muted">
        Vous préférez vous connecter pour voir votre abonnement ?{" "}
        <Link href="/mon-compte" className="font-semibold text-ink underline decoration-brand underline-offset-2 hover:text-brand">
          Se connecter
        </Link>
      </p>
    </PageCompte>
  );
}

/** Abonné déjà connecté : on l'envoie vers la résiliation de son espace, qui affiche son abonnement. */
async function RedirigerSiConnecte() {
  const utilisateur = await utilisateurConnecte();
  if (utilisateur?.abonnement) redirect("/mon-compte/abonnement/resilier");
  return null;
}
