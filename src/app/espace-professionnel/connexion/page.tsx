import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { carteCompte } from "@/components/compte/PageCompte";
import { FormulaireConnexion } from "@/components/compte/FormulaireConnexion";
import { COMPTES_PRO_TEST, professionnelConnecte } from "@/lib/session";

export const metadata: Metadata = {
  title: "Connexion à l'espace professionnel",
  robots: { index: false, follow: false },
};

// L'encart d'accès de test s'affiche en développement, ou avec ACCES_TEST=1 (préproduction)
const afficherAccesTest =
  process.env.NODE_ENV !== "production" || process.env.ACCES_TEST === "1";

async function Formulaire({ suite }: { suite: Promise<string | undefined> }) {
  if (await professionnelConnecte()) redirect("/espace-professionnel");
  return (
    <FormulaireConnexion
      suite={await suite}
      espace="pro"
      accesTest={afficherAccesTest ? COMPTES_PRO_TEST[0] : undefined}
      noteTest="Compte professionnel de démonstration (Cabinet Dupont & Associés)."
    />
  );
}

export default function ConnexionProPage({
  searchParams,
}: PageProps<"/espace-professionnel/connexion">) {
  return (
    <div className="bg-[#faf8f6]">
      <div className="container-site pt-10 pb-16 sm:pt-14 sm:pb-20">
        <section
          aria-labelledby="connexion-pro-titre"
          className={`${carteCompte} mx-auto max-w-md p-6 sm:p-8`}
        >
          <p className="flex items-center gap-2.5 text-sm font-semibold">
            <span className="h-4 w-0.5 rounded-full bg-brand" aria-hidden />
            Espace professionnel
          </p>
          <h1 id="connexion-pro-titre" className="mt-3 text-2xl font-bold">
            Se connecter
          </h1>
          <p className="mt-1 text-sm text-muted">
            Accès réservé aux avocats partenaires et à l&apos;équipe Vench.
          </p>
          <div className="mt-6">
            <Suspense>
              <Formulaire
                suite={searchParams.then((sp) =>
                  typeof sp.suite === "string" ? sp.suite : undefined,
                )}
              />
            </Suspense>
          </div>
        </section>
      </div>
    </div>
  );
}
