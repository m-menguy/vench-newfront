"use client";

import { ID_FORMULAIRE } from "@/components/filtres/PanneauFiltres";
import type { Compteur } from "@/lib/territoires";

/** Liste « Commune » (ou « Département ») de la barre d'outils : renseigne le champ du panneau de filtres et l'applique. */
export function SelectSousZone({
  label,
  cible,
  valeur,
  options,
}: {
  label: string;
  cible: "commune" | "departement";
  valeur: string;
  options: Compteur[];
}) {
  return (
    <label className="flex items-center gap-2 text-sm text-muted">
      {label}
      <select
        defaultValue={valeur}
        onChange={(e) => {
          const form = document.getElementById(ID_FORMULAIRE) as HTMLFormElement | null;
          const champ = form?.elements.namedItem(cible);
          if (!form || !(champ instanceof HTMLInputElement || champ instanceof HTMLSelectElement)) return;
          champ.value = e.target.value;
          form.requestSubmit();
        }}
        className="h-9 max-w-56 rounded-md border border-line bg-white px-2.5 text-sm text-ink outline-none focus:border-brand"
      >
        <option value="">{cible === "commune" ? "Toutes les communes" : "Tous les départements"}</option>
        {options.map((o) => (
          <option key={o.valeur} value={o.valeur}>
            {o.label} ({o.n})
          </option>
        ))}
      </select>
    </label>
  );
}
