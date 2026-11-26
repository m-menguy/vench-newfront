import Image from "next/image";

import { BoutonFavori } from "@/components/selection/BoutonFavori";
import type { Vente } from "@/lib/types";

const tons = {
  bleu: "bg-white/90 text-[#1d4f91]",
  vert: "bg-[#e3f4ea] text-[#1f7a4a]",
};

/** Haut des cartes compactes : photo (ou visuel hachuré), pastille de statut et bouton favori (facultatifs). */
export function VisuelVente({
  vente,
  statut,
  ton = "bleu",
  favori = true,
}: {
  vente: Vente;
  statut?: string;
  ton?: keyof typeof tons;
  favori?: boolean;
}) {
  return (
    <div className="relative aspect-[3/2] overflow-hidden">
      {vente.image ? (
        <Image
          src={vente.image}
          alt=""
          width={400}
          height={267}
          sizes="20rem"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="grid size-full place-items-center bg-[#f1ede8] bg-[repeating-linear-gradient(135deg,transparent_0_14px,rgb(0_0_0/0.035)_14px_15px)] text-ink/60">
          <svg
            viewBox="0 0 24 24"
            className="size-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" />
            <path d="M10 20v-5h4v5" />
          </svg>
        </div>
      )}
      {statut && (
        <span
          className={`absolute top-3 left-3 flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ${tons[ton]}`}
        >
          <span aria-hidden className="size-1.5 rounded-full bg-current" />
          {statut}
        </span>
      )}
      {/* Au-dessus du lien étiré de la carte pour rester cliquable */}
      {favori && <BoutonFavori id={vente.id} className="absolute top-2.5 right-2.5 z-10" />}
    </div>
  );
}
