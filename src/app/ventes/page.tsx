import type { Metadata } from "next";
import { Suspense } from "react";

import { BarreFiltres, FiltresActifs } from "@/components/filtres/BarreFiltres";
import { GrilleVentes, GrilleVentesSkeleton } from "@/components/GrilleVentes";
import { PageHeading } from "@/components/PageHeading";
import { parseFiltres, type SearchParams } from "@/lib/search-params";
import { construireMetadata } from "@/lib/seo";
import { getVentesAVenir } from "@/lib/ventes";

export const metadata: Metadata = construireMetadata({
  titre: "Prochaines ventes aux enchères immobilières en France",
  description:
    "Toutes les ventes aux enchères immobilières judiciaires à venir : appartements, maisons, locaux, terrains. Filtrez par ville, département, budget et tribunal.",
  chemin: "/ventes",
});

export default function VentesPage({ searchParams }: PageProps<"/ventes">) {
  return (
    <>
      <PageHeading
        titre="Prochaines ventes aux enchères immobilières"
        sousTitre="Toutes les ventes judiciaires à venir en France"
        miettes={[{ label: "Prochaines ventes" }]}
      />
      <Suspense fallback={<div className="container-site py-10"><GrilleVentesSkeleton /></div>}>
        <Resultats searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Resultats({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const filtres = parseFiltres(await searchParams);
  const ventes = await getVentesAVenir(filtres);
  return (
    <>
      <BarreFiltres filtres={filtres} />
      <section className="container-site py-10">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-xl font-bold">
            {ventes.length} vente{ventes.length > 1 ? "s" : ""} aux enchères trouvée{ventes.length > 1 ? "s" : ""}
          </h2>
          <FiltresActifs filtres={filtres} />
        </div>
        <GrilleVentes ventes={ventes} />
      </section>
    </>
  );
}
