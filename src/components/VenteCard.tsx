import Image from "next/image";
import Link from "next/link";

import { JoursRestants } from "@/components/JoursRestants";
import { formatDateCourte, formatPrix, formatSurface } from "@/lib/format";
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
};

/** Titres saisis en majuscules -> casse de phrase, sans article initial (« UN STUDIO » -> « Studio »). */
export function titreLisible(titre: string) {
  const enMajuscules = /\b\p{Lu}{3,}\b/u.test(titre.replace(/M²/g, "m²"));
  const t = (enMajuscules ? titre.toLowerCase() : titre).replace(/^(un|une|des)\s+/i, "");
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Titre court des cartes compactes : « Appartement, 51,3 m² » (surface ajoutée si le titre ne la cite pas). */
export function titreCarte(v: Vente) {
  const libelle = titreLisible(v.titre);
  return v.surface && !/m²|m2\b/i.test(libelle) ? `${libelle}, ${formatSurface(v.surface)}` : libelle;
}

/** Carte de vente : photo, mise à prix, puis informations clés et dates. */
export function VenteCard({ vente }: { vente: Vente }) {
  const visite = vente.visites[0];
  const tribunal = getTribunal(vente.tribunalCode);
  const adjugee = vente.prixAdjudication !== undefined;
  const infos = [
    vente.surface && formatSurface(vente.surface),
    vente.occupation !== "Non renseigné" && vente.occupation,
    tribunal && `TJ de ${tribunal.nom}`,
  ].filter(Boolean) as string[];

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line/70 bg-white shadow-[0_8px_24px_-16px_rgb(0_0_0/0.2)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_-16px_rgb(239_125_0/0.35)]">
      <div className="relative aspect-[3/2] overflow-hidden">
        <VenteImage vente={vente} className="h-full transition-transform duration-500 group-hover:scale-105" />
        <span className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 font-display text-xs font-semibold backdrop-blur">
          {vente.type}
        </span>
        {adjugee ? (
          <span className="absolute top-3 right-3 rounded-full bg-ink/80 px-2.5 py-1 font-display text-xs font-bold text-white">
            Adjugé
          </span>
        ) : (
          <JoursRestants date={vente.dateVente} className="absolute top-3 right-3 rounded-full! px-2.5! py-1!" />
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs text-muted">{adjugee ? "Adjugé à" : "Mise à prix"}</p>
        <p className="font-display text-2xl leading-tight font-bold">
          {formatPrix(adjugee ? vente.prixAdjudication! : vente.miseAPrix)}
        </p>

        <h3 className="mt-3 line-clamp-2 leading-snug font-semibold">
          {/* Lien étiré : toute la carte est cliquable */}
          <Link href={`/ventes/${vente.slug}`} className="after:absolute after:inset-0 group-hover:text-brand">
            {titreLisible(vente.titre)}
          </Link>
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
          <Icone d={icones.lieu} className="text-brand" />
          <span className="truncate">
            {vente.ville} ({vente.codePostal})
          </span>
        </p>

        {infos.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-x-2 gap-y-1 text-sm">
            {infos.map((info, i) => (
              <li
                key={info}
                className={`${i > 0 ? "before:mr-2 before:text-line before:content-['•']" : ""} ${
                  info === "Libre" ? "font-semibold text-brand" : ""
                }`}
              >
                {info}
              </li>
            ))}
          </ul>
        )}

        <dl className="mt-auto grid grid-cols-2 gap-3 pt-5 text-sm">
          <div className="border-t border-line/70 pt-3">
            <dt className="text-xs text-muted">Audience</dt>
            <dd className="mt-0.5 font-semibold">
              {formatDateCourte(vente.dateVente)} <span className="block text-xs font-normal text-muted">{heure(vente.heureVente)}</span>
            </dd>
          </div>
          <div className="border-t border-line/70 pt-3">
            <dt className="text-xs text-muted">Visite</dt>
            <dd className="mt-0.5 font-semibold">
              {visite ? (
                <>
                  {formatDateCourte(visite.date)} <span className="block text-xs font-normal text-muted">{heure(visite.debut)}</span>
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
