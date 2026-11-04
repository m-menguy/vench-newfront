"use client";

import { useState } from "react";

import { Icone, icones } from "@/components/vente/Icone";

const bouton =
  "inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium text-ink/80 transition-colors hover:border-brand hover:text-brand";

/** Partager, ajouter l'audience à l'agenda, imprimer. */
export function ActionsVente({ titre, lienAudience }: { titre: string; lienAudience?: string }) {
  const [copie, setCopie] = useState(false);

  async function partager() {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: titre, url }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(url);
      setCopie(true);
      setTimeout(() => setCopie(false), 2000);
    }
  }

  return (
    <div className="flex flex-wrap gap-2 lg:shrink-0 lg:flex-nowrap print:hidden">
      <button type="button" onClick={partager} className={bouton}>
        <Icone d={icones.partager} />
        {copie ? "Lien copié" : "Partager"}
      </button>
      {lienAudience && (
        <a href={lienAudience} download="audience-vench.ics" className={bouton}>
          <Icone d={icones.agenda} />
          Ajouter l&apos;audience à mon agenda
        </a>
      )}
      <button type="button" onClick={() => window.print()} className={bouton}>
        <Icone d={icones.imprimer} />
        Imprimer
      </button>
    </div>
  );
}
