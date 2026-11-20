import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// TODO : brancher l'authentification et l'API d'abonnement.
// En attendant, la session est simulée par un cookie posé à la connexion avec le compte de test
// (voir COMPTES_TEST ci-dessous), depuis /mon-compte.

export const COOKIE_SESSION = "vench_session";
/** Témoin lisible côté client (menu « Mon espace ») ; ne donne accès à rien. */
export const COOKIE_CONNECTE = "vench_connecte";

/**
 * Accès de test, en attendant l'authentification réelle. À RETIRER avant la mise en production.
 * Le compte de démonstration est abonné Investisseur sur l'Essonne.
 */
export const COMPTES_TEST = [
  { email: "test@vench.fr", motDePasse: "VenchTest2026" },
];

export function verifierIdentifiants(email: string, motDePasse: string) {
  return COMPTES_TEST.some(
    (c) =>
      c.email === email.trim().toLowerCase() &&
      c.motDePasse === motDePasse.trim(),
  );
}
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

export type Alerte = {
  id: string;
  titre: string;
  frequence: string;
  active: boolean;
  /** Recherche correspondante (pour la consulter ou la modifier) */
  lien: string;
};

export type Facture = {
  id: string;
  periode: string;
  libelle: string;
  montant: number;
  url: string;
};

export type Utilisateur = {
  prenom: string;
  email: string;
  favoris: number;
  alertes: number;
  listeAlertes: Alerte[];
  factures: Facture[];
  /** Ventes correspondant aux alertes depuis la dernière visite */
  nouvellesVentes: number;
  /** Favoris de départ du compte (les favoris sont ensuite mémorisés dans le navigateur) */
  favorisParDefaut: number[];
  abonnement: Abonnement | null;
  /** Instant ISO de la résiliation, si l'abonnement est résilié */
  resilieLe?: string;
};

const DEMO: Utilisateur = {
  prenom: "Camille",
  email: "test@vench.fr",
  favoris: 3,
  alertes: 2,
  listeAlertes: [
    {
      id: "a1",
      titre: "Appartements dans l'Essonne, jusqu'à 100 000 €",
      frequence: "Un e-mail par jour quand une vente correspond",
      active: true,
      lien: "/ventes?departement=91&type=Appartement&prixMax=100000",
    },
    {
      id: "a2",
      titre: "Calendrier des audiences de l'Essonne",
      frequence: "Un e-mail chaque lundi",
      active: true,
      lien: "/calendrier?par=departement&departement=91",
    },
  ],
  factures: [
    {
      id: "F-2026-10-4821",
      periode: "Octobre 2026",
      libelle: "Investisseur, Essonne",
      montant: 9.9,
      url: "#",
    },
  ],
  nouvellesVentes: 2,
  favorisParDefaut: [166704, 166597, 166731],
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

/* -------------------------------------------------------------------------- */
/* Espace professionnel (back office)                                          */
/* -------------------------------------------------------------------------- */

export const COOKIE_SESSION_PRO = "vench_session_pro";

/** Accès de test du back office, en attendant l'authentification réelle. À RETIRER avant la mise en production. */
export const COMPTES_PRO_TEST = [
  { email: "pro@vench.fr", motDePasse: "VenchPro2026", nom: "Maître Claire Duval" },
];

export type Professionnel = { nom: string; email: string };

export function verifierIdentifiantsPro(
  email: string,
  motDePasse: string,
): Professionnel | null {
  const compte = COMPTES_PRO_TEST.find(
    (c) =>
      c.email === email.trim().toLowerCase() &&
      c.motDePasse === motDePasse.trim(),
  );
  return compte ? { nom: compte.nom, email: compte.email } : null;
}

export async function professionnelConnecte(): Promise<Professionnel | null> {
  const email = (await cookies()).get(COOKIE_SESSION_PRO)?.value;
  const compte = COMPTES_PRO_TEST.find((c) => c.email === email);
  return compte ? { nom: compte.nom, email: compte.email } : null;
}

/** Garde des pages du back office : renvoie vers la connexion si aucun professionnel n'est connecté. */
export async function exigerProfessionnel(
  chemin = "/espace-professionnel",
): Promise<Professionnel> {
  const pro = await professionnelConnecte();
  if (!pro)
    redirect(
      `/espace-professionnel/connexion?suite=${encodeURIComponent(chemin)}`,
    );
  return pro;
}
