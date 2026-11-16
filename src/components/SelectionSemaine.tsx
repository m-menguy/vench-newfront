import Link from "next/link";

import { CarteVenteCompacte, Icone } from "@/components/selection/CarteVenteCompacte";
import { chiffresCles } from "@/lib/site";
import type { Vente } from "@/lib/types";

const nombre = new Intl.NumberFormat("fr-FR");

export function SelectionSemaine({ ventes }: { ventes: Vente[] }) {
  if (ventes.length === 0) return null;

  return (
    <section className="bg-[#faf8f6] py-16 lg:py-20">
      <div className="container-site">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="section-title">La sélection de la semaine</h2>
            <p className="mt-1.5 text-sm text-muted">Ventes mises en avant par les avocats qui les conduisent.</p>
          </div>
          <Link
            href="/ventes"
            className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-dark hover:text-brand"
          >
            Voir les {nombre.format(chiffresCles.ventesAVenir)} ventes à venir
            <Icone className="size-4 transition-transform group-hover:translate-x-0.5">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </Icone>
          </Link>
        </div>

        <ul className="defilement-barre flex snap-x snap-mandatory gap-4 overflow-x-auto pt-1 pb-4">
          {ventes.map((v) => (
            <li key={v.id} className="w-[78%] max-w-72 shrink-0 snap-start sm:w-64">
              <CarteVenteCompacte vente={v} miseEnAvant />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
