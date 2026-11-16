import Link from "next/link";

import { CompteARebours } from "@/components/selection/CompteARebours";
import { VisuelVente } from "@/components/selection/VisuelVente";
import { titreCarte } from "@/components/VenteCard";
import { formatDate, formatPrix } from "@/lib/format";
import type { Vente } from "@/lib/types";

export function Icone({ children, className = "size-3.5" }: { children: React.ReactNode; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}

/** Carte compacte d'une vente à venir : visuel, statut, informations clés, mise à prix et date d'audience. */
export function CarteVenteCompacte({
  vente,
  miseEnAvant = false,
  abonne = false,
}: {
  vente: Vente;
  miseEnAvant?: boolean;
  /** Abonné : pas de mention « réservé aux abonnés » */
  abonne?: boolean;
}) {
  const visite = vente.visites[0];
  const titre = titreCarte(vente);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-line/80 bg-white transition-shadow hover:shadow-[0_14px_30px_-18px_rgb(15_23_42/0.3)]">
      <VisuelVente vente={vente} statut="À venir" />

      <div className="flex flex-1 flex-col p-4">
        {miseEnAvant && (
          <span className="mb-2.5 self-start rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand-dark">
            Mise en avant
          </span>
        )}
        <h3 className="line-clamp-2 text-[15px] leading-snug font-semibold">
          {/* Lien étiré : toute la carte est cliquable */}
          <Link href={`/ventes/${vente.slug}`} className="after:absolute after:inset-0 group-hover:text-brand">
            {titre}
          </Link>
        </h3>
        <p className="mt-1.5 truncate text-sm text-muted">
          {vente.ville} ({vente.departementCode})
        </p>

        <ul className="mt-2 space-y-1 text-xs">
          {visite && (
            <li className="flex items-center gap-1.5 text-muted">
              <Icone>
                <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" />
                <circle cx="12" cy="12" r="2.5" />
              </Icone>
              Visite le {formatDate(visite.date)}
            </li>
          )}
          {!abonne && (
            <li className="flex items-start gap-1.5 font-medium text-brand-dark">
              <Icone className="mt-px size-3.5">
                <rect x="5" y="11" width="14" height="9" rx="1.5" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </Icone>
              Adresse, documents et avocat réservés aux abonnés
            </li>
          )}
        </ul>

        <div className="mt-auto pt-3.5">
          <div className="flex items-end justify-between gap-3 border-t border-line/70 pt-3">
            <p>
              <span className="block text-xs font-semibold">Mise à prix</span>
              <span className="text-lg leading-tight font-bold">{formatPrix(vente.miseAPrix)}</span>
            </p>
            <p className="text-right">
              <span className="block text-sm font-semibold">{formatDate(vente.dateVente)}</span>
              <span className="text-sm text-muted">
                <CompteARebours date={vente.dateVente} />
              </span>
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
