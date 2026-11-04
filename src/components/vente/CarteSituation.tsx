"use client";

import { useState } from "react";

import { Icone, icones } from "@/components/vente/Icone";

const vues = [
  { id: "plan", label: "Plan", type: "m" },
  { id: "satellite", label: "Satellite", type: "k" },
] as const;

/** Carte chargée à la demande : aucun appel à Google Maps tant que le visiteur ne l'a pas demandé. */
export function CarteSituation({ lieu }: { lieu: string }) {
  const [vue, setVue] = useState<(typeof vues)[number]["id"] | null>(null);
  const type = vues.find((v) => v.id === vue)?.type;
  const q = encodeURIComponent(lieu);

  return (
    <div className="overflow-hidden rounded-2xl border border-line/70 bg-white print:hidden">
      <div className="flex items-center gap-1 border-b border-line/70 p-1.5" role="tablist">
        {vues.map((v) => (
          <button
            key={v.id}
            type="button"
            role="tab"
            aria-selected={vue === v.id}
            onClick={() => setVue(v.id)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              vue === v.id ? "bg-brand text-white" : "text-ink/70 hover:text-ink"
            }`}
          >
            {v.label}
          </button>
        ))}
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${q}`}
          target="_blank"
          rel="noopener"
          className="ml-auto px-3 text-xs text-muted hover:text-brand"
        >
          Ouvrir dans Google Maps
        </a>
      </div>

      {type ? (
        <iframe
          title={`Carte : ${lieu}`}
          src={`https://maps.google.com/maps?q=${q}&t=${type}&z=13&output=embed`}
          className="block aspect-[16/9] w-full sm:aspect-[21/9]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <div className="flex aspect-[16/9] flex-col sm:aspect-[21/9] items-center justify-center gap-3 bg-[repeating-linear-gradient(135deg,var(--color-surface)_0_12px,white_12px_24px)] p-6 text-center">
          <Icone d={icones.carte} className="size-7 text-brand" />
          <p className="font-semibold">Le bien se situe à {lieu}</p>
          <button type="button" onClick={() => setVue("plan")} className="btn-outline px-4! py-2! text-sm">
            Afficher la carte
          </button>
          <p className="max-w-sm text-xs text-muted">La carte est fournie par Google Maps et chargée à votre demande.</p>
        </div>
      )}
    </div>
  );
}
