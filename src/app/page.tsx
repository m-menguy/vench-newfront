import { HeroRecherche } from "@/components/HeroRecherche";
import { JournauxPartenaires } from "@/components/JournauxPartenaires";
import { DepartementsParRegion, type ResultatVente } from "@/components/DepartementsParRegion";
import { Newsletter } from "@/components/Newsletter";
import { Parcours } from "@/components/Parcours";
import { ResultatsAdjudication } from "@/components/ResultatsAdjudication";
import { SelectionSemaine } from "@/components/SelectionSemaine";
import { construireMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { getSelectionDeLaSemaine, getVentesAdjugees, getVentesAVenir } from "@/lib/ventes";

export const metadata = construireMetadata({
  titre: "Vench – Ventes aux enchères immobilières judiciaires en France",
  titreAbsolu: true,
  description: site.description,
  chemin: "/",
});

export default async function Home() {
  const [toutes, selection, adjugees] = await Promise.all([
    getVentesAVenir(),
    getSelectionDeLaSemaine(),
    getVentesAdjugees(),
  ]);

  const ventesParDepartement: Record<string, number> = {};
  for (const v of toutes) ventesParDepartement[v.departementCode] = (ventesParDepartement[v.departementCode] ?? 0) + 1;

  // Résultats (prix d'adjudication) par département, transmis à la carte
  const resultatsParDepartement: Record<string, ResultatVente[]> = {};
  for (const v of adjugees) {
    (resultatsParDepartement[v.departementCode] ??= []).push({
      slug: v.slug,
      titre: v.titre,
      ville: v.ville,
      dateVente: v.dateVente,
      miseAPrix: v.miseAPrix,
      prixAdjudication: v.prixAdjudication!,
    });
  }

  return (
    <>
      <HeroRecherche />

      <JournauxPartenaires />

      <SelectionSemaine ventes={selection} />

      <Parcours />

      <DepartementsParRegion
        ventesParDepartement={ventesParDepartement}
        resultatsParDepartement={resultatsParDepartement}
      />

      <ResultatsAdjudication exemple={adjugees[0]} />

      <Newsletter />
    </>
  );
}
