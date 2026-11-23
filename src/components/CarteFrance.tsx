"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import carte from "@/data/carte-france.json";
import { departements } from "@/data/referentiel";

// Fond de carte : IGN – Admin Express (Licence ouverte Etalab), via github.com/gregoiredavid/france-geojson,
// projeté et simplifié en SVG.

const parCode = new Map(departements.map((d) => [d.code, d]));

/** Teinte des départements sans vente de la région sélectionnée. */
export const teinteRegion = "color-mix(in srgb, var(--color-brand) 18%, white)";

/** Couleur selon le nombre de ventes à venir. */
export function teinte(n: number) {
  if (n >= 4) return "var(--color-brand)";
  if (n >= 2) return "color-mix(in srgb, var(--color-brand) 65%, white)";
  if (n === 1) return "color-mix(in srgb, var(--color-brand) 35%, white)";
  return "#e6e6e6";
}

type Props = {
  ventesParDepartement: Record<string, number>;
  /** Départements de la région mise en avant (les autres sont estompés) */
  codesActifs?: string[];
  /** Département mis en avant depuis la liste */
  codeSurvole?: string;
  /** Département zoomé (contrôlé par le parent) */
  codeZoome?: string | null;
  /** Demande de zoom sur un département (ou retour à la France : null) */
  onZoom: (code: string | null) => void;
  /** Mode sélection : un clic appelle `onSelection` (ni zoom ni navigation) */
  onSelection?: (code: string) => void;
  /** Département sélectionné en mode sélection (mis en avant comme un département zoomé) */
  codeSelectionne?: string;
  /** Qualificatif des ventes comptées (« à venir », « adjugée »…) */
  qualificatif?: (n: number) => string;
};

type Survol = { code: string; x: number; y: number } | null;

/** Boîte englobante d'un tracé SVG (commandes M/L/Z en coordonnées absolues). */
function boite(d: string) {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [, x, y] of d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)) {
    x0 = Math.min(x0, +x);
    x1 = Math.max(x1, +x);
    y0 = Math.min(y0, +y);
    y1 = Math.max(y1, +y);
  }
  return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
}

const MARGE = 4;
const W = carte.largeur + 2 * MARGE;
const H = carte.hauteur + 2 * MARGE;

const tracesMetropole = new Map(carte.departements.map((d) => [d.code, d.d]));

/** Transformation qui centre le département et l'agrandit pour qu'il occupe ~55 % de la carte. */
function transformation(code: string) {
  const b = boite(tracesMetropole.get(code)!);
  const s = Math.min(Math.max(Math.min((0.55 * W) / b.width, (0.55 * H) / b.height), 1.6), 14);
  const cx = b.x + b.width / 2 + MARGE;
  const cy = b.y + b.height / 2 + MARGE;
  return { code, s, tx: W / 2 - s * cx, ty: H / 2 - s * cy };
}

/** Départements zoomables (présents sur la carte métropolitaine). */
export const estZoomable = (code: string) => tracesMetropole.has(code);

const aVenir = () => "à venir";

export function CarteFrance({
  ventesParDepartement,
  codesActifs,
  codeSurvole,
  codeZoome,
  onZoom,
  onSelection,
  codeSelectionne,
  qualificatif = aVenir,
}: Props) {
  const router = useRouter();
  const [survol, setSurvol] = useState<Survol>(null);
  const conteneur = useRef<HTMLDivElement>(null);
  const zoom = codeZoome && estZoomable(codeZoome) ? transformation(codeZoome) : null;

  const zoomer = (code: string | null) => {
    setSurvol(null);
    onZoom(code);
  };

  useEffect(() => {
    if (!codeZoome) return;
    const echap = (e: KeyboardEvent) => e.key === "Escape" && onZoom(null);
    document.addEventListener("keydown", echap);
    return () => document.removeEventListener("keydown", echap);
  }, [codeZoome, onZoom]);

  const libelle = (n: number) =>
    n > 0 ? `${n} vente${n > 1 ? "s" : ""} ${qualificatif(n)}` : `Aucune vente ${qualificatif(1)}`;

  const zone = (code: string, d: string, epaisseur = 1) => {
    const dep = parCode.get(code);
    if (!dep) return null;
    const n = ventesParDepartement[code] ?? 0;
    const url = `/departements/${dep.slug}`;
    const zoome = codeZoome === code || codeSelectionne === code;
    const enAvant = zoome || survol?.code === code || codeSurvole === code;
    const dansRegion = codesActifs?.includes(code);
    const estompe = codeZoome || codeSelectionne ? !zoome : codesActifs && !dansRegion;

    return (
      <a
        key={code}
        href={url}
        aria-label={`${dep.code} ${dep.nom} : ${libelle(n)}`}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (onSelection) return onSelection(code);
          // 1er clic : zoom ; clic sur le département zoomé (ou outre-mer, sans zoom) : page du département
          if (zoome) router.push(url);
          else zoomer(code);
        }}
        onPointerMove={(e) => {
          // Au doigt, pas d'info-bulle : elle resterait affichée sous le doigt et masquerait le zoom
          if (e.pointerType === "touch") return;
          const r = conteneur.current!.getBoundingClientRect();
          setSurvol({ code, x: e.clientX - r.left, y: e.clientY - r.top });
        }}
        onPointerLeave={() => setSurvol(null)}
        onFocus={() => setSurvol(null)}
        className="outline-none focus-visible:[&>path]:stroke-ink"
      >
        <path
          d={d}
          fill={
            zoome
              ? "var(--color-brand)"
              : enAvant
                ? "var(--color-brand-dark)"
                : n === 0 && dansRegion && !codeZoome
                  ? teinteRegion
                  : teinte(n)
          }
          stroke={zoome ? "var(--color-ink)" : "white"}
          strokeWidth={zoome ? 1.5 : epaisseur}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          className="cursor-pointer transition-[fill,opacity] duration-300"
          style={{ opacity: estompe && !enAvant ? (codeZoome || codeSelectionne ? 0.4 : 0.6) : 1 }}
        />
      </a>
    );
  };

  const infos = survol ? parCode.get(survol.code) : undefined;
  const nSurvol = survol ? (ventesParDepartement[survol.code] ?? 0) : 0;
  const Z = carte.zoomParis.taille;
  const T = carte.outreMer.taille;

  return (
    <div ref={conteneur} className="relative overflow-hidden rounded-2xl">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        role="group"
        aria-label="Carte des ventes aux enchères par département"
        onClick={() => codeZoome && zoomer(null)}
      >
        {/* France métropolitaine : groupe zoomable (transition CSS sur transform) */}
        <g
          className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{
            transformOrigin: "0 0",
            transform: zoom ? `translate(${zoom.tx}px, ${zoom.ty}px) scale(${zoom.s})` : "none",
          }}
        >
          <g transform={`translate(${MARGE} ${MARGE})`}>
            {/* Le département zoomé est dessiné en dernier pour que son contour passe au-dessus */}
            {[...carte.departements]
              .sort(
                (a, b) =>
                  Number(a.code === (zoom?.code ?? codeSelectionne)) -
                  Number(b.code === (zoom?.code ?? codeSelectionne)),
              )
              .map((d) => zone(d.code, d.d))}
          </g>
        </g>

        {/* Médaillons (masqués pendant le zoom) */}
        <g
          className="transition-opacity duration-300"
          style={{ opacity: zoom ? 0 : 1, pointerEvents: zoom ? "none" : undefined }}
          transform={`translate(${MARGE} ${MARGE})`}
        >
          {/* Paris et petite couronne (dans la Manche, en haut à gauche) */}
          <rect width={Z} height={Z} rx="10" fill="white" stroke="var(--color-line)" />
          {[...carte.zoomParis.departements]
            .sort((a, b) => Number(a.code === codeSelectionne) - Number(b.code === codeSelectionne))
            .map((d) => zone(d.code, d.d, 1.2))}
          <text x="2" y={Z + 13} className="fill-muted font-display text-[10px]">
            Paris & petite couronne
          </text>

          {/* Outre-mer (dans l'Atlantique, à gauche) : pas de zoom, la fiche s'ouvre dans le panneau */}
          <g transform={`translate(0 ${carte.hauteur - 5 * (T + 6) + 6})`}>
            {carte.outreMer.territoires.map((t, i) => (
              <g key={t.code} transform={`translate(0 ${i * (T + 6)})`}>
                <rect width={T} height={T} rx="8" fill="white" stroke="var(--color-line)" />
                {zone(t.code, t.d, 0.5)}
              </g>
            ))}
          </g>
        </g>
      </svg>

      {/* Retour à la France entière */}
      {zoom && (
        <button
          type="button"
          onClick={() => zoomer(null)}
          className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 font-display text-xs font-semibold shadow-md ring-1 ring-line/70 backdrop-blur transition-colors hover:text-brand"
        >
          <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
            <path d="M15 5l-7 7 7 7" />
          </svg>
          France entière
        </button>
      )}

      {/* Info-bulle */}
      {survol && infos && (
        <div
          role="status"
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+12px)] rounded-xl bg-ink px-3 py-2 text-xs whitespace-nowrap text-white shadow-lg"
          style={{ left: survol.x, top: survol.y }}
        >
          <span className="font-display font-semibold">
            {infos.code} · {infos.nom}
          </span>
          <span className="block text-white/70">
            {codeZoome === survol.code && !onSelection ? "Cliquez pour voir les ventes →" : libelle(nSurvol)}
          </span>
        </div>
      )}
    </div>
  );
}
