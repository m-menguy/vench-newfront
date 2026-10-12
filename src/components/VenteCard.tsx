import Image from "next/image";
import Link from "next/link";

import { JoursRestants } from "@/components/JoursRestants";
import { formatDate, formatPrix, formatSurface } from "@/lib/format";
import type { Vente } from "@/lib/types";
import { getTribunal } from "@/lib/ventes";

export function VenteImage({ vente, className = "" }: { vente: Vente; className?: string }) {
  return vente.image ? (
    <Image
      src={vente.image}
      alt={`${vente.type} : ${vente.titre.toLowerCase()} à ${vente.ville}`}
      width={600}
      height={450}
      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
      className={`aspect-[4/3] w-full object-cover ${className}`}
    />
  ) : (
    <div className={`flex aspect-[4/3] w-full items-center justify-center bg-surface ${className}`}>
      <Image src="/img/logo.svg" alt="" width={160} height={34} className="opacity-25" />
    </div>
  );
}

export function titreComplet(v: Vente) {
  return [v.titre, v.surface && formatSurface(v.surface), v.ville].filter(Boolean).join(" • ");
}

const heure = (h: string) => h.replace(":", "h");

function Icone({ d, className = "" }: { d: React.ReactNode; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`size-4 shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {d}
    </svg>
  );
}

const icones = {
  lieu: (
    <>
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </>
  ),
  surface: <path d="M3 21V3h4v4h4v4h4v4h4v6zM3 13h4M3 17h8" />,
  occupation: (
    <>
      <circle cx="8" cy="15" r="4" />
      <path d="M10.8 12.2L20 3M16 7l3 3" />
    </>
  ),
  tribunal: <path d="M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-6 10 6z" />,
  calendrier: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  visite: (
    <>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
};

/** Carte de vente : photo et mise à prix en avant, informations clés en dessous. */
export function VenteCard({ vente }: { vente: Vente }) {
  const visite = vente.visites[0];
  const tribunal = getTribunal(vente.tribunalCode);
  const adjugee = vente.prixAdjudication !== undefined;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_8px_24px_-16px_rgb(0_0_0/0.25)] ring-1 ring-line/60 transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_-16px_rgb(239_125_0/0.45)]">
      <div className="relative overflow-hidden">
        <VenteImage vente={vente} className="transition-transform duration-500 group-hover:scale-105" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

        <span className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 font-display text-xs font-semibold backdrop-blur">
          {vente.type}
        </span>
        {adjugee ? (
          <span className="absolute top-3 right-3 rounded-full bg-ink/80 px-2.5 py-1 font-display text-xs font-bold text-white">
            Adjugé
          </span>
        ) : (
          <JoursRestants date={vente.dateVente} className="absolute top-3 right-3 rounded-full! px-2.5! py-1! shadow" />
        )}

        <div className="absolute inset-x-4 bottom-3 text-white">
          <p className="text-xs text-white/80">{adjugee ? "Adjugé à" : "Mise à prix"}</p>
          <p className="font-display text-2xl leading-tight font-bold">
            {formatPrix(adjugee ? vente.prixAdjudication! : vente.miseAPrix)}
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 leading-snug font-bold">
          {/* Lien étiré : toute la carte est cliquable */}
          <Link href={`/ventes/${vente.slug}`} className="after:absolute after:inset-0 group-hover:text-brand">
            {vente.titre}
          </Link>
        </h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
          <Icone d={icones.lieu} className="text-brand" />
          <span className="truncate">
            {vente.ville} · {vente.codePostal}
          </span>
        </p>

        <ul className="mt-3 flex flex-wrap gap-1.5 text-xs">
          {vente.surface && (
            <li className="flex items-center gap-1 rounded-full bg-surface px-2.5 py-1">
              <Icone d={icones.surface} className="size-3.5 text-muted" />
              {formatSurface(vente.surface)}
            </li>
          )}
          {vente.occupation !== "Non renseigné" && (
            <li
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 ${
                vente.occupation === "Libre" ? "bg-brand-soft font-semibold text-brand" : "bg-surface"
              }`}
            >
              <Icone d={icones.occupation} className="size-3.5" />
              {vente.occupation}
            </li>
          )}
          {tribunal && (
            <li className="flex items-center gap-1 rounded-full bg-surface px-2.5 py-1">
              <Icone d={icones.tribunal} className="size-3.5 text-muted" />
              TJ de {tribunal.nom}
            </li>
          )}
        </ul>

        <dl className="mt-auto grid grid-cols-2 gap-3 border-t border-line/70 pt-4 text-xs">
          <div>
            <dt className="flex items-center gap-1 text-muted">
              <Icone d={icones.calendrier} className="size-3.5" /> Audience
            </dt>
            <dd className="mt-0.5 font-display text-sm font-semibold">
              {formatDate(vente.dateVente)} <span className="font-normal text-muted">· {heure(vente.heureVente)}</span>
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1 text-muted">
              <Icone d={icones.visite} className="size-3.5" /> Visite
            </dt>
            <dd className="mt-0.5 font-display text-sm font-semibold">
              {visite ? (
                <>
                  {formatDate(visite.date)} <span className="font-normal text-muted">· {heure(visite.debut)}</span>
                </>
              ) : (
                <span className="font-normal text-muted">Non renseignée</span>
              )}
            </dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
