import { OngletsSelection } from "@/components/OngletsSelection";
import { VenteCard } from "@/components/VenteCard";
import type { Vente } from "@/lib/types";

const carte = (v: Vente) => (
  <div key={v.id} className="w-[82%] shrink-0 snap-start sm:w-80">
    <VenteCard vente={v} />
  </div>
);

export function SelectionSemaine({ aVenir, adjugees }: { aVenir: Vente[]; adjugees: Vente[] }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white via-brand-soft to-white py-20">
      <div className="container-site">
        <div className="mb-8 max-w-2xl">
          <p className="mb-2 font-display text-sm font-semibold tracking-widest text-brand uppercase">
            À ne pas manquer
          </p>
          <h2 className="section-title">Notre sélection des ventes de la semaine</h2>
        </div>

        <OngletsSelection
          onglets={[
            {
              cle: "a-venir",
              label: "À venir",
              cartes: aVenir.map(carte),
              lien: { href: "/ventes", label: "Voir toutes les ventes" },
            },
            {
              cle: "adjugees",
              label: "Adjugées cette semaine",
              cartes: adjugees.map(carte),
              lien: { href: "/resultats", label: "Voir tous les résultats" },
            },
          ]}
        />
      </div>
    </section>
  );
}
