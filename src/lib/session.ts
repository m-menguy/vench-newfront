import { cookies } from "next/headers";

// TODO : brancher l'authentification et l'API d'abonnement.
// En attendant, la session est simulée par un cookie : `document.cookie = "vench_session=demo; path=/"`
// dans la console du navigateur pour se « connecter » avec le compte de démonstration.

export const COOKIE_SESSION = "vench_session";
/** Date de résiliation du compte de démonstration (à remplacer par l'état renvoyé par l'API). */
export const COOKIE_RESILIATION = "vench_resiliation";

export type Abonnement = {
  reference: string;
  formule: string;
  perimetre: string;
  periodicite: "mois" | "annee";
  prix: number;
  /** Dates AAAA-MM-JJ */
  souscritLe: string;
  /** Prochain prélèvement (au mois) ou fin de la période payée (à l'année) */
  echeance: string;
  /** Formule moins chère proposée avant de résilier */
  alternative?: { libelle: string; prix: number };
};

export type Utilisateur = {
  prenom: string;
  email: string;
  favoris: number;
  alertes: number;
  abonnement: Abonnement | null;
  /** Instant ISO de la résiliation, si l'abonnement est résilié */
  resilieLe?: string;
};

const DEMO: Utilisateur = {
  prenom: "Camille",
  email: "camille@exemple.fr",
  favoris: 3,
  alertes: 2,
  abonnement: {
    reference: "AB-2026-10-4821",
    formule: "Investisseur",
    perimetre: "Essonne (91)",
    periodicite: "mois",
    prix: 9.9,
    souscritLe: "2026-10-27",
    echeance: "2026-11-27",
    alternative: { libelle: "L'Essentiel sur l'Essonne", prix: 5.9 },
  },
};

export async function utilisateurConnecte(): Promise<Utilisateur | null> {
  const c = await cookies();
  if (!c.has(COOKIE_SESSION)) return null;
  const resilieLe = c.get(COOKIE_RESILIATION)?.value;
  return { ...DEMO, ...(resilieLe && { resilieLe }) };
}
