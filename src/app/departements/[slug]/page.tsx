import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { JsonLd } from "@/components/JsonLd";
import { titreComplet } from "@/components/VenteCard";
import { PageVentes } from "@/components/ventes/PageVentes";
import { departements, departementsParRegion, type Departement } from "@/data/referentiel";
import { construireMetadata, urlAbsolue } from "@/lib/seo";
import { dansDepartement } from "@/lib/territoires";
import { getDepartementBySlug, getVentesAVenir } from "@/lib/ventes";

export function generateStaticParams() {
  return departements.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/departements/[slug]">): Promise<Metadata> {
  const d = getDepartementBySlug((await params).slug);
  if (!d) return {};
  const n = (await getVentesAVenir({ departement: d.code })).length;
  return construireMetadata({
    titre: `Ventes aux enchères immobilières ${dansDepartement(d)} (${d.code})`,
    description:
      `${n > 0 ? `${n} vente${n > 1 ? "s" : ""} aux enchères à venir` : "Ventes aux enchères immobilières"} ${dansDepartement(d)} (${d.code}) : ` +
      `appartements, maisons, locaux. Mises à prix, audiences et tribunaux.`,
    chemin: `/departements/${d.slug}`,
  });
}

/** Page département : la liste des ventes à venir, filtrée et contextualisée sur le département. */
export default function DepartementPage({ params, searchParams }: PageProps<"/departements/[slug]">) {
  // Résolu dans les zones de chargement (params n'est connu qu'à la requête pour la partie dynamique)
  const departement = params.then(({ slug }) => getDepartementBySlug(slug) ?? notFound());
  return (
    <>
      <Suspense fallback={null}>
        <DonneesStructurees departement={departement} />
      </Suspense>
      <PageVentes searchParams={searchParams} departementFixe={departement.then((d) => d.code)} />
    </>
  );
}

async function DonneesStructurees({ departement: promesse }: { departement: Promise<Departement> }) {
  const departement = await promesse;
  const ventes = await getVentesAVenir({ departement: departement.code });
  const region = departementsParRegion.find((g) => g.departements.some((d) => d.code === departement.code));

  return (
    <JsonLd
      donnees={{
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: `Ventes aux enchères immobilières ${dansDepartement(departement)} (${departement.code})`,
        url: urlAbsolue(`/departements/${departement.slug}`),
        inLanguage: "fr-FR",
        about: { "@type": "AdministrativeArea", name: departement.nom, containedInPlace: region?.region },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: ventes.length,
          itemListElement: ventes.map((v, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: titreComplet(v),
            url: urlAbsolue(`/ventes/${v.slug}`),
          })),
        },
      }}
    />
  );
}
