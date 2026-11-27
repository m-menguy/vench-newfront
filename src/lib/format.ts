const prix = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const surface = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });

export const formatPrix = (montant: number) => prix.format(montant);

const nombre = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

/** Fourchette au m² : "2 900 – 3 400 €/m²" (coupure possible seulement après le tiret). */
export const formatFourchetteM2 = (bas: number, haut: number) =>
  `${nombre.format(bas)}\u00a0– ${nombre.format(haut)}\u00a0€/m²`;

export const formatSurface = (m2: number) => `${surface.format(m2)} m²`;

/** "2026-11-19" -> "19/11/2026" (sans passer par Date pour éviter les décalages de fuseau). */
export function formatDate(iso: string) {
  const [a, m, j] = iso.split("-");
  return `${j}/${m}/${a}`;
}

const dateCourte = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

/** "2026-11-19" -> "jeu. 19 nov." */
export function formatDateCourte(iso: string) {
  return dateCourte.format(new Date(`${iso}T00:00:00Z`));
}

/** "2026-11-19" -> "jeudi 19 novembre 2026" */
export function formatDateLongue(iso: string) {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
}

/** Nombre de jours entre `ref` et `iso` (dates AAAA-MM-JJ). */
export function joursRestants(iso: string, ref: string) {
  return Math.round((Date.parse(iso) - Date.parse(ref)) / 86_400_000);
}

/** Date-heure ISO avec le décalage de Paris (heure d'hiver/été), ex. « 2026-11-19T14:00:00+01:00 ». */
export function dateHeureParis(iso: string, heure: string) {
  const decalage =
    new Intl.DateTimeFormat("en", { timeZone: "Europe/Paris", timeZoneName: "longOffset" })
      .formatToParts(new Date(`${iso}T12:00:00Z`))
      .find((p) => p.type === "timeZoneName")
      ?.value.replace("GMT", "") || "+01:00";
  return `${iso}T${heure}:00${decalage}`;
}

const dateSansJour = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "2026-11-27" -> "27 novembre 2026" */
export function formatDateTexte(iso: string) {
  return dateSansJour.format(new Date(`${iso}T00:00:00Z`));
}

/** Espace insécable : empêche « 14 » et « h » d'être séparés en fin de ligne. */
const NBSP = "\u00a0";

/** "14:00" -> "14 h", "13:30" -> "13 h 30" (espaces insécables). */
export function formatHeure(hhmm: string) {
  const [h, m] = hhmm.split(":");
  return m && m !== "00" ? `${Number(h)}${NBSP}h${NBSP}${m}` : `${Number(h)}${NBSP}h`;
}

/** Instant ISO -> "29 octobre 2026 à 1 h 20" (heure de Paris). */
export function formatDateHeure(instant: string) {
  const d = new Date(instant);
  const jour = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" }).format(d);
  const [h, m] = new Intl.DateTimeFormat("fr-FR", { hour: "numeric", minute: "2-digit", timeZone: "Europe/Paris" })
    .format(d)
    .split(":");
  return `${jour} à ${formatHeure(`${h}:${m}`)}`;
}
