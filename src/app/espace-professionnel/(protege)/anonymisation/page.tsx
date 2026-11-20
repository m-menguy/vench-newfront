import type { Metadata } from "next";

import { Anonymisation } from "@/components/backoffice/Anonymisation";
import { boutonSecondaire, Picto, pictos } from "@/components/backoffice/ui";
import { DOCUMENTS_ANONYMISATION, getAnnonces } from "@/lib/espace-pro";
import { exigerProfessionnel } from "@/lib/session";

export const metadata: Metadata = { title: "Anonymisation des documents" };

export default async function AnonymisationPage() {
  await exigerProfessionnel("/espace-professionnel/anonymisation");
  const annonces = await getAnnonces();
  const adresses = Object.fromEntries(
    annonces.map((a) => [
      a.id,
      { adresse: a.adresse, ville: a.ville, reference: a.reference },
    ]),
  );
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Anonymisation des documents
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Masquez les données personnelles (propriétaire saisi, occupants,
            dates de naissance, téléphones) avant de publier un document sur une
            annonce.
          </p>
        </div>
        {/* TODO : envoi du document et détection automatique */}
        <label className={`${boutonSecondaire} cursor-pointer`}>
          <Picto d={pictos.envoi} />
          Déposer un document
          <input type="file" accept="application/pdf" className="sr-only" />
        </label>
      </div>
      <Anonymisation documents={DOCUMENTS_ANONYMISATION} adresses={adresses} />
    </div>
  );
}
