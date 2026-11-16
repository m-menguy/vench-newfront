"use client";

import { useSyncExternalStore } from "react";

const onglets = [
  { id: "particuliers", label: "Particuliers" },
  { id: "professionnels", label: "Professionnels" },
] as const;
type Onglet = (typeof onglets)[number]["id"];

const abonner = (rappel: () => void) => {
  window.addEventListener("hashchange", rappel);
  return () => window.removeEventListener("hashchange", rappel);
};
const ongletDeLAncre = (): Onglet => (window.location.hash === "#professionnels" ? "professionnels" : "particuliers");

/** Onglets Particuliers / Professionnels ; l'ancre (#professionnels) ouvre directement le bon onglet. */
export function OngletsAbonnement({ particuliers, professionnels }: Record<Onglet, React.ReactNode>) {
  const actif = useSyncExternalStore(abonner, ongletDeLAncre, () => "particuliers" as Onglet);

  const choisir = (id: Onglet) => {
    history.replaceState(null, "", id === "professionnels" ? "#professionnels" : window.location.pathname);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  };

  return (
    <>
      <div role="tablist" aria-label="Offres" className="mt-6 inline-flex rounded-full border border-line bg-white p-1">
        {onglets.map((o) => (
          <button
            key={o.id}
            type="button"
            role="tab"
            id={`onglet-${o.id}`}
            aria-selected={actif === o.id}
            aria-controls={`panneau-${o.id}`}
            onClick={() => choisir(o.id)}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
              actif === o.id ? "bg-ink text-white" : "text-ink/70 hover:text-ink"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
      {onglets.map((o) => (
        <div
          key={o.id}
          role="tabpanel"
          id={`panneau-${o.id}`}
          aria-labelledby={`onglet-${o.id}`}
          hidden={actif !== o.id}
        >
          {o.id === "particuliers" ? particuliers : professionnels}
        </div>
      ))}
    </>
  );
}
