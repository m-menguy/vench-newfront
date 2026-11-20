"use client";

import { useActionState, useState } from "react";

import { enregistrerProfil, type EtatProfil } from "@/app/actions";
import { SectionWidget } from "@/components/backoffice/SectionWidget";
import { boutonPrincipal } from "@/components/backoffice/ui";

/** Onglet Widget : réglage de la couleur et code d'installation. */
export function PageWidget({
  couleur: initiale,
  identifiant,
  actif,
  email,
}: {
  couleur: string;
  identifiant: string;
  actif: boolean;
  email: string;
}) {
  const [couleur, setCouleur] = useState(initiale);
  const [etat, action, enCours] = useActionState<EtatProfil, FormData>(
    enregistrerProfil,
    { statut: "idle" },
  );
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="email" value={email} />
      <SectionWidget
        couleur={couleur}
        onCouleur={setCouleur}
        identifiant={identifiant}
        actif={actif}
      />
      <div className="flex items-center justify-end gap-3">
        {etat.statut === "succes" && (
          <p role="status" className="text-sm text-emerald-700">
            Couleur enregistrée.
          </p>
        )}
        <button
          type="submit"
          disabled={enCours || couleur === initiale}
          className={boutonPrincipal}
        >
          {enCours ? "Enregistrement…" : "Enregistrer la couleur"}
        </button>
      </div>
    </form>
  );
}
