import { joursRestants } from "@/lib/format";

/** Date de visite ou d'audience d'une vente, pour les rappels de l'espace abonné. */
export type Echeance = {
  venteId: number;
  type: "visite" | "vente";
  /** Date ISO (AAAA-MM-JJ) et heure de début (HH:MM) */
  date: string;
  heure: string;
  fin: string;
  titre: string;
  ville: string;
  slug: string;
  lieu: string;
};

export type EtapeRappel = "J-7" | "J-1";

/**
 * Rappel à afficher pour une échéance, selon le jour (`ref`, AAAA-MM-JJ) :
 * - « J-7 » de J-7 à J-2 (un abonné qui ne s'est pas connecté à J-7 le voit à sa connexion suivante) ;
 * - « J-1 » la veille, ou le jour même s'il ne s'est pas connecté la veille.
 */
export function etapeRappel(date: string, ref: string): EtapeRappel | null {
  const jours = joursRestants(date, ref);
  if (jours < 0) return null;
  if (jours <= 1) return "J-1";
  if (jours <= 7) return "J-7";
  return null;
}

/** Identifiant d'un rappel déjà vu : chaque étape d'une échéance ne s'affiche qu'une fois. */
export const cleRappel = (e: Echeance, etape: EtapeRappel) => `${e.venteId}:${e.type}:${e.date}:${etape}`;

/** Jour en cours à Paris (AAAA-MM-JJ). */
export const aujourdhuiParis = () => new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Paris" });
