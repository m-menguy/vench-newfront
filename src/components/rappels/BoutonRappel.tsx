"use client";

import Link from "next/link";

import { useRappel, type TypeRappel } from "@/components/rappels/stockage";
import { Icone, icones } from "@/components/vente/Icone";

const classes =
  "inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors print:hidden";
const neutre = "border-line bg-white text-ink/80 hover:border-brand hover:text-brand";
const libelles = { visite: "M'alerter avant la visite", vente: "M'alerter avant la vente" };

function BoutonRappel({ id, type }: { id: number; type: TypeRappel }) {
  const { actif, basculer } = useRappel(id, type);
  return (
    <button
      type="button"
      onClick={basculer}
      aria-pressed={actif}
      className={`${classes} ${actif ? "border-brand/40 bg-brand-soft text-brand-dark hover:border-brand" : neutre}`}
    >
      <Icone d={icones.cloche} />
      {actif ? `Alerte ${type === "visite" ? "visite" : "vente"} activée` : libelles[type]}
    </button>
  );
}

/** Alertes de la visite et de la vente : rappels à J-7 et J-1, dans l'espace abonné. */
export function BoutonsRappel({
  id,
  visite,
  connecte,
  suite,
}: {
  id: number;
  /** Une date de visite est annoncée */
  visite: boolean;
  connecte: boolean;
  suite: string;
}) {
  return (
    <div className="mt-4 print:hidden">
      <div className="flex flex-wrap gap-2">
        {connecte ? (
          <>
            {visite && <BoutonRappel id={id} type="visite" />}
            <BoutonRappel id={id} type="vente" />
          </>
        ) : (
          <Link href={`/mon-compte?suite=${encodeURIComponent(suite)}`} className={`${classes} ${neutre}`}>
            <Icone d={icones.cloche} />
            Se connecter pour activer une alerte
          </Link>
        )}
      </div>
      <p className="mt-2 text-xs text-muted">Un rappel 7 jours avant et la veille, dans votre espace abonné.</p>
    </div>
  );
}
