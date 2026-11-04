import { dateHeureParis } from "@/lib/format";

/** "2026-11-19T14:00:00+01:00" -> "20261119T130000Z" */
function horodatageUTC(isoAvecDecalage: string) {
  return new Date(isoAvecDecalage).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

const echapper = (s: string) => s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");

/** Lien `data:` vers un fichier .ics d'un seul événement, à utiliser avec l'attribut `download`. */
export function lienAgenda({
  uid,
  titre,
  date,
  debut,
  fin,
  lieu,
  description,
}: {
  uid: string;
  titre: string;
  /** Date ISO (AAAA-MM-JJ) */
  date: string;
  debut: string;
  fin: string;
  lieu?: string;
  description?: string;
}) {
  const lignes = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Vench//Ventes aux enchères//FR",
    "BEGIN:VEVENT",
    `UID:${uid}@vench.fr`,
    `DTSTAMP:${horodatageUTC(dateHeureParis(date, debut))}`,
    `DTSTART:${horodatageUTC(dateHeureParis(date, debut))}`,
    `DTEND:${horodatageUTC(dateHeureParis(date, fin))}`,
    `SUMMARY:${echapper(titre)}`,
    lieu && `LOCATION:${echapper(lieu)}`,
    description && `DESCRIPTION:${echapper(description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].filter(Boolean);
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lignes.join("\r\n"))}`;
}

/** "14:00" + 2 h -> "16:00" */
export function ajouterHeures(heure: string, n: number) {
  const [h, m] = heure.split(":").map(Number);
  return `${String(Math.min(23, h + n)).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
