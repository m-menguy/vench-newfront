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
      <h1 className="text-3xl font-bold">Profil du cabinet</h1>
      <FormulaireProfil
        profil={profil}
        nbAnnonces={annonces.filter((a) => a.visible).length}
      />
    </div>
  );
}
