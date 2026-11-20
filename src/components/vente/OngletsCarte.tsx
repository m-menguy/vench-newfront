"use client";

/* eslint-disable @next/next/no-img-element -- images WMS de l'IGN, calculées à la volée */

import Link from "next/link";
import { useState } from "react";

import { CarteGoogle, CLE_GOOGLE_MAPS } from "@/components/vente/CarteGoogle";
import { Icone } from "@/components/vente/Icone";
import { cadenas } from "@/components/vente/Reserve";
import type { Coordonnees } from "@/lib/geo";
import { imageIGN, type Couche } from "@/lib/ign";

const onglets = [
  { id: "situation", label: "Situation" },
  { id: "cadastre", label: "Cadastre" },
  { id: "plu", label: "PLU" },
] as const;
type Onglet = (typeof onglets)[number]["id"];

const zone =
  "relative aspect-[4/3] w-full overflow-hidden bg-[#f6f1ea] sm:aspect-[21/9]";
const segment = "flex rounded-lg bg-surface p-0.5";
const bouton = (actif: boolean) =>
  `flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
    actif ? "bg-white text-ink shadow-sm" : "text-ink/60 hover:text-ink"
  }`;

/** Image fixe de l'IGN (sans Google Maps) : plan + parcelles, ou plan + zonage du PLU. */
function ImageIGN({
  couche,
  centre,
  floue = false,
}: {
  couche: Couche;
  centre: Coordonnees;
  floue?: boolean;
}) {
  const { fond, superposition } = imageIGN(couche, centre);
  const classes = `absolute inset-0 size-full object-cover ${floue ? "scale-105 blur-[3px]" : ""}`;
  return (
    <>
      <img key={fond} src={fond} alt="" className={classes} loading="lazy" />
      {superposition && (
        <img
          key={superposition}
          src={superposition}
          alt=""
          className={classes}
          loading="lazy"
        />
      )}
      {!floue && (
        <span
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full text-brand drop-shadow"
          aria-hidden
        >
          <svg
            viewBox="0 0 24 24"
            className="size-8"
            fill="currentColor"
            stroke="white"
            strokeWidth="1.5"
          >
            <path d="M12 2C8 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3-7-7-7z" />
          </svg>
        </span>
      )}
    </>
  );
}

/** Carte de situation (publique) ; cadastre et zonage du PLU réservés aux abonnés. Affichée d'emblée. */
export function OngletsCarte({
  lieu,
  commune,
  centre,
  abonne,
}: {
  /** Adresse recherchée (« Ville 94130, France ») */
  lieu: string;
  /** Libellé affiché (« Ville (94130) ») */
  commune: string;
  centre: Coordonnees | null;
  abonne: boolean;
}) {
  const [onglet, setOnglet] = useState<Onglet>("situation");
  const [satellite, setSatellite] = useState(false);
  const google = Boolean(CLE_GOOGLE_MAPS && centre);
  const verrouille = onglet !== "situation" && !abonne;
  // Plan / satellite : toujours sur la situation, et sur le cadastre et le PLU avec Google Maps
  const choixFond = !verrouille && (onglet === "situation" || google);
  const recherche = centre ? `${centre.lat},${centre.lng}` : lieu;

  return (
    <div className="overflow-hidden rounded-2xl border border-line/70 bg-white print:hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-line/70 p-2">
        <div role="tablist" aria-label="Type de carte" className={segment}>
          {onglets.map((o) => (
            <button
              key={o.id}
              type="button"
              role="tab"
              aria-selected={onglet === o.id}
              onClick={() => setOnglet(o.id)}
              className={bouton(onglet === o.id)}
            >
              {o.label}
              {!abonne && o.id !== "situation" && (
                <Icone d={cadenas} className="size-3.5 text-brand-dark" />
              )}
            </button>
          ))}
        </div>

        <div className="ml-auto">
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(recherche)}`}
            target="_blank"
            rel="noopener"
            title="Ouvrir dans Google Maps"
            className="grid size-9 place-items-center rounded-lg text-ink/60 transition-colors hover:bg-surface hover:text-brand"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden
            >
              <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
            </svg>
            <span className="sr-only">Ouvrir dans Google Maps</span>
          </a>
        </div>
      </div>

      <div role="tabpanel" className={zone}>
        {choixFond && (
          <div
            className="absolute top-2 right-2 z-10 flex rounded-lg bg-white/95 p-0.5 shadow-md"
            aria-label="Fond de carte"
          >
            <button
              type="button"
              aria-pressed={!satellite}
              onClick={() => setSatellite(false)}
              className={bouton(!satellite)}
            >
              Plan
            </button>
            <button
              type="button"
              aria-pressed={satellite}
              onClick={() => setSatellite(true)}
              className={bouton(satellite)}
            >
              Satellite
            </button>
          </div>
        )}
        {verrouille ? (
          <>
            {centre && <ImageIGN couche={onglet} centre={centre} floue />}
            <div className="absolute inset-0 grid place-items-center bg-white/55 p-4">
              <div className="max-w-xs rounded-xl bg-white p-5 text-center shadow-lg">
                <Icone d={cadenas} className="mx-auto size-5 text-brand" />
                <p className="mt-2 font-semibold">
                  {onglet === "cadastre" ? "Plan cadastral" : "Zonage du PLU"} :{" "}
                  {commune}
                </p>
                <p className="mt-1 text-sm text-muted">Réservé aux abonnés.</p>
                <Link
                  href="/abonnement"
                  className="btn-primary mt-3 px-4! py-2! text-sm"
                >
                  S&apos;abonner
                </Link>
              </div>
            </div>
          </>
        ) : google && centre ? (
          <CarteGoogle
            key={onglet}
            centre={centre}
            lieu={lieu}
            couche={onglet === "situation" ? undefined : onglet}
            satellite={satellite}
            className="absolute inset-0"
          />
        ) : onglet === "situation" ? (
          // Sans clé d'API : carte Google intégrée standard (couleurs non personnalisables)
          <iframe
            title={`Carte : ${commune}`}
            src={`https://maps.google.com/maps?q=${encodeURIComponent(recherche)}&t=${satellite ? "k" : "m"}&z=13&output=embed`}
            className="absolute inset-0 size-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        ) : centre ? (
          <ImageIGN couche={onglet} centre={centre} />
        ) : (
          <p className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-muted">
            Carte indisponible pour cette commune.
          </p>
        )}
      </div>

      <p className="border-t border-line/70 px-3 py-2 text-right text-xs text-muted">
        {onglet === "situation"
          ? "Position indicative : centre de la commune."
          : onglet === "cadastre"
            ? "Parcelles cadastrales : IGN, Parcellaire Express."
            : "Zonage : Géoportail de l'urbanisme. Le règlement fait foi."}
      </p>
    </div>
  );
}
