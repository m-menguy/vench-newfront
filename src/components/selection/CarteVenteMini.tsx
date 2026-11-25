import Image from "next/image";
import Link from "next/link";

import { titreCarte } from "@/components/VenteCard";
import { formatDate, formatPrix } from "@/lib/format";
import type { Vente } from "@/lib/types";

/** Petite carte d'une vente, pour les listes secondaires (autres ventes du tribunal…). */
export function CarteVenteMini({ vente }: { vente: Vente }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-line/80 bg-white transition-shadow hover:shadow-[0_10px_24px_-16px_rgb(15_23_42/0.3)]">
      <div className="aspect-[16/9] overflow-hidden bg-[#f1ede8]">
        {vente.image ? (
          <Image
            src={vente.image}
            alt=""
            width={320}
            height={180}
            sizes="14rem"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="size-full bg-[repeating-linear-gradient(135deg,transparent_0_14px,rgb(0_0_0/0.035)_14px_15px)]" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-3">
        <h3 className="truncate text-sm font-bold">
          {/* Lien étiré : toute la carte est cliquable */}
          <Link href={`/ventes/${vente.slug}`} className="after:absolute after:inset-0 group-hover:text-brand">
            {titreCarte(vente)}
          </Link>
        </h3>
        <p className="truncate text-xs text-muted">
          {vente.ville} ({vente.departementCode})
        </p>
        <p className="mt-auto flex items-baseline justify-between gap-2 pt-2 text-xs">
          <span className="text-sm font-bold">{formatPrix(vente.miseAPrix)}</span>
          <span className="text-muted">{formatDate(vente.dateVente)}</span>
        </p>
      </div>
    </article>
  );
}
