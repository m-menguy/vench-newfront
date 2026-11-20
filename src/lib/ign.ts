import type { Coordonnees } from "@/lib/geo";

/* -------------------------------------------------------------------------- */
/* Couches de l'IGN (Géoplateforme, gratuites et sans clé)                     */
/* -------------------------------------------------------------------------- */

export type Couche = "cadastre" | "plu";

/** Demi-largeur de la vue (en mètres, projection Web Mercator) selon la couche. */
const RAYON: Record<Couche, number> = { cadastre: 700, plu: 1600 };
const R = 20037508.342789244;

function versMercator({ lat, lng }: Coordonnees) {
  return {
    x: (lng * R) / 180,
    y: (Math.log(Math.tan(((90 + lat) * Math.PI) / 360)) * R) / Math.PI,
  };
}

/** Image fixe (plan IGN + parcelles ou zonage du PLU), utilisée quand Google Maps n'est pas configuré. */
export function imageIGN(
  couche: Couche,
  centre: Coordonnees,
  largeur = 1200,
  hauteur = 520,
) {
  const { x, y } = versMercator(centre);
  const dx = RAYON[couche];
  const dy = (dx * hauteur) / largeur;
  const bbox = [x - dx, y - dy, x + dx, y + dy].join(",");
  const commun = `SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&CRS=EPSG:3857&BBOX=${bbox}&WIDTH=${largeur}&HEIGHT=${hauteur}&FORMAT=image/png`;
  return {
    fond: `https://data.geopf.fr/wms-r/wms?${commun}&LAYERS=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2${couche === "cadastre" ? ",CADASTRALPARCELS.PARCELLAIRE_EXPRESS&STYLES=," : "&STYLES="}`,
    superposition:
      couche === "plu"
        ? `https://data.geopf.fr/wms-v/ows?${commun}&LAYERS=zone_secteur&STYLES=&TRANSPARENT=true`
        : undefined,
  };
}

/** Tuile 256 px d'une couche IGN pour la grille Google Maps (x, y, zoom). */
export function tuileIGN(couche: Couche, x: number, y: number, zoom: number) {
  if (couche === "cadastre") {
    return `https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=CADASTRALPARCELS.PARCELLAIRE_EXPRESS&STYLE=PCI%20vecteur&TILEMATRIXSET=PM&TILEMATRIX=${zoom}&TILEROW=${y}&TILECOL=${x}&FORMAT=image/png`;
  }
  const taille = (2 * R) / 2 ** zoom;
  const bbox = [
    -R + x * taille,
    R - (y + 1) * taille,
    -R + (x + 1) * taille,
    R - y * taille,
  ].join(",");
  return `https://data.geopf.fr/wms-v/ows?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=zone_secteur&STYLES=&CRS=EPSG:3857&BBOX=${bbox}&WIDTH=256&HEIGHT=256&FORMAT=image/png&TRANSPARENT=true`;
}
