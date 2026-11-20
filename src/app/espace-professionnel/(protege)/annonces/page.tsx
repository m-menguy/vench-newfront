import type { Metadata } from "next";
import Link from "next/link";

import { TableauAnnonces } from "@/components/backoffice/TableauAnnonces";
import { boutonPrincipal, Picto, pictos } from "@/components/backoffice/ui";
import { getAnnonces } from "@/lib/espace-pro";
import { ligneAnnonce } from "@/lib/espace-pro-lignes";
import { dateDuJour } from "@/lib/ventes";
import { exigerProfessionnel } from "@/lib/session";

export const metadata: Metadata = { title: "Mes annonces" };

export default async function MesAnnoncesPage() {
  await exigerProfessionnel("/espace-professionnel/annonces");
  const annonces = await getAnnonces();
  const ref = await dateDuJour();
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Mes annonces</h1>
          <p className="mt-1 text-sm text-muted">
            Toutes les ventes publiées par votre cabinet sur Vench.
          </p>
        </div>
        <Link href="/deposer-une-annonce" className={boutonPrincipal}>
          <Picto d={pictos.plus} />
          Déposer une annonce
        </Link>
      </div>
      <TableauAnnonces
        lignes={annonces.map((a) => ligneAnnonce(a, ref))}
        titre={<p className="text-sm text-muted">{annonces.length} annonces</p>}
      />
    </div>
  );
}
