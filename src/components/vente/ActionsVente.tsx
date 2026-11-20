"use client";

import { useState } from "react";

import { coeur, useFavori } from "@/components/selection/BoutonFavori";
import { Icone, icones } from "@/components/vente/Icone";

const bouton =
  "inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium text-ink/80 transition-colors hover:border-brand hover:text-brand";

/** Favoris, partage de l'annonce, impression. */
export function ActionsVente({ id, titre }: { id: number; titre: string }) {
  const { actif, basculer } = useFavori(id);
  const [copie, setCopie] = useState(false);

  // Partage natif (mobile, certains navigateurs), sinon copie du lien
  const partager = async () => {
    const url = window.location.href.split(/[?#]/)[0];
    if (navigator.share) {
      try {
        await navigator.share({ title: titre, url });
      } catch {}
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopie(true);
      setTimeout(() => setCopie(false), 2500);
    } catch {}
  };

  return (
    <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:flex-nowrap print:hidden">
      <button
        type="button"
        onClick={basculer}
        aria-pressed={actif}
        className={`${bouton} ${actif ? "text-brand" : ""}`}
      >
        <svg
          viewBox="0 0 24 24"
          className="size-4"
          fill={actif ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden
        >
          {coeur}
        </svg>
        {actif ? "Dans vos favoris" : "Ajouter aux favoris"}
      </button>
      <button type="button" onClick={partager} className={`${bouton} ${copie ? "text-brand" : ""}`}>
        <Icone d={icones.partager} />
        <span aria-live="polite">{copie ? "Lien copié" : "Partager l'annonce"}</span>
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-1.5 px-2 py-2 text-sm text-muted transition-colors hover:text-brand"
      >
        <Icone d={icones.imprimer} />
        Imprimer
      </button>
    </div>
  );
}
