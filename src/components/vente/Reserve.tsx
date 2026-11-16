import Link from "next/link";

import { Icone } from "@/components/vente/Icone";

export const cadenas = (
  <>
    <rect x="5" y="11" width="14" height="9" rx="1.5" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </>
);

/**
 * Texte flouté à la place d'une information réservée. Le contenu affiché est un leurre :
 * la vraie valeur n'est jamais envoyée au navigateur d'un visiteur non abonné.
 */
export function Floute({ leurre, className = "" }: { leurre: string; className?: string }) {
  return (
    <>
      <span aria-hidden className={`pointer-events-none blur-[5px] select-none ${className}`}>
        {leurre}
      </span>
      <span className="sr-only">Réservé aux abonnés</span>
    </>
  );
}

/** « 🔒 Réservé aux abonnés · Voir les formules » */
export function MentionReservee({ className = "", lien = true }: { className?: string; lien?: boolean }) {
  return (
    <span className={`inline-flex flex-wrap items-center gap-x-1 text-xs text-muted ${className}`}>
      <Icone d={cadenas} className="size-3.5 text-brand-dark" />
      Réservé aux abonnés
      {lien && (
        <>
          {" "}
          ·{" "}
          <Link
            href="/abonnement"
            className="font-medium text-brand-dark underline underline-offset-2 hover:text-brand"
          >
            Voir les formules
          </Link>
        </>
      )}
    </span>
  );
}
