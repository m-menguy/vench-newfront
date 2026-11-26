import type { Metadata } from "next";

import { PageWidget } from "@/components/backoffice/PageWidget";
import { getProfil } from "@/lib/espace-pro";
import { exigerProfessionnel } from "@/lib/session";

export const metadata: Metadata = { title: "Widget" };

export default async function WidgetPage() {
  await exigerProfessionnel("/espace-professionnel/widget");
  const profil = await getProfil();
  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-3xl font-bold">Widget</h1>
      <PageWidget
        couleur={profil.widget.couleur}
        identifiant={profil.widget.identifiant}
        actif={profil.widget.actif}
        email={profil.email}
      />
    </div>
  );
}
