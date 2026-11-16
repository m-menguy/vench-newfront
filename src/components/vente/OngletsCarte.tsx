"use client";

import { useState } from "react";

import { CarteSituation } from "@/components/vente/CarteSituation";
import { Icone, icones } from "@/components/vente/Icone";
import { cadenas } from "@/components/vente/Reserve";

const onglets = [
  { id: "situation", label: "Carte de situation" },
  { id: "parcellaire", label: "Carte parcellaire" },
  { id: "plu", label: "Informations PLU" },
] as const;

/** Carte de situation (publique) ; plan parcellaire et PLU réservés aux abonnés. */
export function OngletsCarte({ lieu, commune, abonne }: { lieu: string; commune: string; abonne: boolean }) {
  const [actif, setActif] = useState<(typeof onglets)[number]["id"]>("situation");

  return (
    <div className="overflow-hidden rounded-2xl border border-line/70 bg-white">
      <div role="tablist" className="flex overflow-x-auto bg-ink p-1">
        {onglets.map((o) => (
          <button
            key={o.id}
            type="button"
            role="tab"
            aria-selected={actif === o.id}
            onClick={() => setActif(o.id)}
            className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
              actif === o.id ? "bg-brand text-white" : "text-white/75 hover:text-white"
            }`}
          >
            {o.label}
            {!abonne && o.id !== "situation" && <Icone d={cadenas} className="size-3.5" />}
          </button>
        ))}
      </div>

      <div role="tabpanel">
        {actif === "situation" ? (
          <div className="[&>div]:rounded-none [&>div]:border-0">
            <CarteSituation lieu={lieu} />
          </div>
        ) : (
          <div className="flex aspect-[16/9] flex-col items-center justify-center gap-3 bg-[repeating-linear-gradient(135deg,var(--color-surface)_0_12px,white_12px_24px)] p-6 text-center sm:aspect-[21/9]">
            <Icone d={abonne ? icones.carte : cadenas} className="size-7 text-brand" />
            <p className="font-semibold">
              {actif === "parcellaire" ? "Plan cadastral" : "Informations d'urbanisme (PLU)"} : {commune}
            </p>
            <p className="max-w-sm text-sm text-muted">
              {abonne
                ? "Le plan cadastral et les règles d'urbanisme figurent dans le cahier des conditions de vente, parmi les documents de la vente."
                : "Le plan cadastral et les informations PLU de la parcelle sont réservés aux abonnés."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
