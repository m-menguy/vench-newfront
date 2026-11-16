import type { Metadata } from "next";

import { PageVentes } from "@/components/ventes/PageVentes";
import { construireMetadata } from "@/lib/seo";

export const metadata: Metadata = construireMetadata({
  titre: "Ventes aux enchères immobilières à venir",
  description:
    "Toutes les ventes aux enchères immobilières judiciaires à venir : appartements, maisons, locaux, terrains. Filtrez par lieu, tribunal, date d'audience, type de bien et mise à prix.",
  chemin: "/ventes",
});

export default function VentesPage({ searchParams }: PageProps<"/ventes">) {
  return <PageVentes searchParams={searchParams} />;
}
