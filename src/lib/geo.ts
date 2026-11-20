import { cacheLife } from "next/cache";

export type Coordonnees = { lat: number; lng: number };

/** Centre de la commune du bien (API Découpage administratif, gratuite et sans clé), mis en cache. */
export async function coordonneesCommune(
  ville: string,
  codePostal: string,
): Promise<Coordonnees | null> {
  "use cache";
  cacheLife("max");
  try {
    const url = `https://geo.api.gouv.fr/communes?codePostal=${encodeURIComponent(codePostal)}&nom=${encodeURIComponent(ville)}&fields=centre&limit=1`;
    const reponse = await fetch(url);
    if (!reponse.ok) return null;
    const [commune] = (await reponse.json()) as {
      centre?: { coordinates: [number, number] };
    }[];
    if (!commune?.centre) return null;
    const [lng, lat] = commune.centre.coordinates;
    return { lat, lng };
  } catch {
    return null;
  }
}
