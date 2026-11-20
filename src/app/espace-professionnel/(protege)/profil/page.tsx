import type { Metadata } from "next";

import { FormulaireProfil } from "@/components/backoffice/FormulaireProfil";
import { getAnnonces, getProfil } from "@/lib/espace-pro";
import { exigerProfessionnel } from "@/lib/session";

export const metadata: Metadata = { title: "Profil du cabinet" };

export default async function ProfilPage() {
  await exigerProfessionnel("/espace-professionnel/profil");
  const [profil, annonces] = await Promise.all([getProfil(), getAnnonces()]);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Profil du cabinet</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Ces informations accompagnent chacune de vos annonces. Choisissez
          celles que les visiteurs peuvent voir : l&apos;aperçu à droite se met
          à jour.
        </p>
      </div>
      <FormulaireProfil
        profil={profil}
        nbAnnonces={annonces.filter((a) => a.visible).length}
      />
    </div>
  );
}
