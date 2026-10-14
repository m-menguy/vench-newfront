import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeading } from "@/components/PageHeading";
import { type ResultatAdjuge, ResultatsParCarte } from "@/components/ResultatsParCarte";
import { construireMetadata } from "@/lib/seo";
import { getDepartement, getTribunal, getVentesAdjugees } from "@/lib/ventes";

export const metadata: Metadata = construireMetadata({
  titre: "Résultats des ventes aux enchères immobilières",
  description:
    "Les derniers résultats des ventes aux enchères immobilières judiciaires : prix d'adjudication, mise à prix et écart, par tribunal et par département.",
  chemin: "/resultats",
});

export default function ResultatsPage({ searchParams }: PageProps<"/resultats">) {
  return (
    <>
      <PageHeading
        titre="Résultats des ventes"
        sousTitre="Les derniers biens adjugés"
        miettes={[{ label: "Résultats des ventes" }]}
      />
      <Suspense
        fallback={
          <div className="container-site py-12">
            <div className="h-96 animate-pulse rounded-2xl bg-surface" />
          </div>
        }
      >
        <TableauResultats searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function TableauResultats({ searchParams }: Pick<PageProps<"/resultats">, "searchParams">) {
  const brut = (await searchParams).departement;
  const departement = getDepartement(Array.isArray(brut) ? brut[0] : (brut ?? ""));
  const resultats: ResultatAdjuge[] = (await getVentesAdjugees()).map((v) => ({
    id: v.id,
    slug: v.slug,
    titre: v.titre,
    type: v.type,
    ville: v.ville,
    surface: v.surface,
    image: v.image,
    dateVente: v.dateVente,
    miseAPrix: v.miseAPrix,
    prixAdjudication: v.prixAdjudication!,
    tribunal: getTribunal(v.tribunalCode)?.nom ?? v.tribunalCode,
    departementCode: v.departementCode,
  }));

  return (
    <div className="bg-gradient-to-b from-brand-soft via-white to-white">
      <div className="container-site py-12">
        <div className="mb-8 max-w-2xl">
          <p className="mb-2 font-display text-sm font-semibold tracking-widest text-brand uppercase">
            Partout en France
          </p>
          <h2 className="section-title">Les derniers biens adjugés, département par département</h2>
        </div>
        <ResultatsParCarte resultats={resultats} departementInitial={departement?.code} />
      </div>
    </div>
  );
}
