import Link from "next/link";

import { JsonLd } from "@/components/JsonLd";
import { OngletsAbonnement } from "@/components/abonnement/OngletsAbonnement";
import { Particuliers } from "@/components/abonnement/Particuliers";
import { Professionnels } from "@/components/abonnement/Professionnels";
import { prixFormule } from "@/lib/offres";
import { construireMetadata, filAriane, ID_ORGANISATION } from "@/lib/seo";

export const metadata = construireMetadata({
  titre: "S'abonner aux ventes aux enchères immobilières",
  description:
    "Formules Vench sans engagement dès 5,90 € par mois : détails des ventes, alertes, calcul des frais et résultats d'adjudication, sur un département ou toute la France.",
  chemin: "/abonnement",
});

export default function AbonnementPage() {
  const donneesStructurees = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Abonnement Vench",
    provider: { "@id": ID_ORGANISATION },
    areaServed: { "@type": "Country", name: "France" },
    offers: (["essentiel", "investisseur"] as const).flatMap((f) =>
      (["departement", "france"] as const).map((z) => ({
        "@type": "Offer",
        name: `${f === "essentiel" ? "Essentiel" : "Investisseur"} – ${z === "france" ? "France entière" : "1 département"}`,
        price: prixFormule(f, z, "mois"),
        priceCurrency: "EUR",
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: prixFormule(f, z, "mois"),
          priceCurrency: "EUR",
          unitText: "mois",
        },
      })),
    ),
  };

  return (
    <>
      <JsonLd donnees={donneesStructurees} />
      <JsonLd donnees={filAriane([{ label: "S'abonner" }])} />

      <div className="bg-[#faf8f6]">
        <div className="container-site pt-8 pb-16">
          <nav aria-label="Fil d'Ariane" className="text-xs text-muted">
            <ol className="flex flex-wrap gap-1">
              <li>
                <Link href="/" className="hover:text-brand">
                  Accueil
                </Link>
              </li>
              <li className="text-ink before:mr-1 before:text-muted before:content-['›']">S&apos;abonner</li>
            </ol>
          </nav>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">S&apos;abonner à Vench</h1>
          <p className="mt-2 max-w-2xl text-muted">
            Des formules sans engagement pour suivre les ventes, et des services pour les professionnels.
          </p>

          <OngletsAbonnement professionnels={<Professionnels />} particuliers={<Particuliers />} />
        </div>
      </div>
    </>
  );
}
