// Données de l'espace professionnel (back office des avocats).
// TODO : brancher sur l'API du back office ; données de démonstration en attendant.

import { joursRestants } from "@/lib/format";

export type IssueAudience = "adjugee" | "reportee" | "non-requise" | "carence";

export type DocumentAnnonce = {
  id: string;
  libelle: string;
  poids: string;
  precision?: string;
  ajouteLe: string;
  anonymisation: "anonymise" | "a-verifier" | "non-necessaire";
  telechargements: number;
};

export type Annonce = {
  id: number;
  /** Réf. Vench */
  reference: number;
  type: string;
  surface: number;
  /** « Maison 4 pièces - 112 m² » */
  titre: string;
  /** « Appartement T3 de 68 m² à Bordeaux » */
  titreLong: string;
  adresse: string;
  codePostal: string;
  ville: string;
  /** AAAA-MM-JJ, HH:MM */
  audience: { date: string; heure: string };
  tribunal: string;
  chambre: string;
  miseAPrix: number;
  visible: boolean;
  /** Mise en valeur payée jusqu'à l'audience */
  miseEnValeur: boolean;
  vues: number;
  clics: number;
  favoris: number;
  clicsDetail: {
    documents: number;
    telephone: number;
    email: number;
    site: number;
  };
  publieeLe: string;
  visite?: { date: string; heure: string };
  photos: string[];
  documents: DocumentAnnonce[];
  resultat?: { issue: IssueAudience; prix?: number };
};

export type StatutAnnonce =
  | "a-venir"
  | "audience-passee"
  | "adjugee"
  | "reportee"
  | "non-requise"
  | "carence";

const PIECES = [
  "Façade",
  "Séjour",
  "Cuisine",
  "Chambre 1",
  "Chambre 2",
  "Salle de bain",
  "Balcon",
  "Vue sur la Garonne",
  "Entrée",
  "Dégagement",
  "Cave",
  "Parties communes",
];

const DOCUMENTS: Omit<DocumentAnnonce, "id" | "telechargements">[] = [
  {
    libelle: "Cahier des conditions de vente",
    poids: "2,4 Mo",
    ajouteLe: "2026-10-02",
    anonymisation: "anonymise",
  },
  {
    libelle: "Procès-verbal descriptif",
    poids: "3,1 Mo",
    ajouteLe: "2026-10-02",
    anonymisation: "anonymise",
  },
  {
    libelle: "Diagnostics techniques",
    poids: "5,7 Mo",
    precision: "DPE, amiante, plomb, électricité",
    ajouteLe: "2026-10-02",
    anonymisation: "non-necessaire",
  },
  {
    libelle: "Avis de vente",
    poids: "0,4 Mo",
    ajouteLe: "2026-10-02",
    anonymisation: "non-necessaire",
  },
  {
    libelle: "Plan cadastral",
    poids: "1,2 Mo",
    ajouteLe: "2026-10-02",
    anonymisation: "non-necessaire",
  },
];

function documents(
  n: number,
  telechargements: number[],
  aVerifier: number[] = [],
): DocumentAnnonce[] {
  return DOCUMENTS.slice(0, n).map((d, i) => ({
    ...d,
    id: `d${i + 1}`,
    telechargements: telechargements[i] ?? 0,
    anonymisation: aVerifier.includes(i) ? "a-verifier" : d.anonymisation,
  }));
}

export const ANNONCES: Annonce[] = [
  {
    id: 91204,
    reference: 91204,
    type: "Maison",
    surface: 112,
    titre: "Maison 4 pièces - 112 m²",
    titreLong: "Maison 4 pièces de 112 m² à Libourne",
    adresse: "14, rue des Vignes",
    codePostal: "33500",
    ville: "Libourne",
    audience: { date: "2026-12-11", heure: "14:00" },
    tribunal: "TJ de Libourne",
    chambre: "Chambre des saisies immobilières",
    miseAPrix: 85_000,
    visible: true,
    miseEnValeur: true,
    vues: 1248,
    clics: 186,
    favoris: 34,
    clicsDetail: { documents: 88, telephone: 52, email: 27, site: 19 },
    publieeLe: "2026-09-28",
    visite: { date: "2026-11-27", heure: "14:00" },
    photos: PIECES.slice(0, 8),
    documents: documents(4, [41, 22, 15, 6]),
  },
  {
    id: 91377,
    reference: 91377,
    type: "Appartement",
    surface: 68,
    titre: "Appartement T3 - 68 m²",
    titreLong: "Appartement T3 de 68 m² à Bordeaux",
    adresse: "27, quai des Chartrons",
    codePostal: "33000",
    ville: "Bordeaux",
    audience: { date: "2027-01-08", heure: "10:00" },
    tribunal: "TJ de Bordeaux",
    chambre: "Chambre des saisies immobilières",
    miseAPrix: 120_000,
    visible: true,
    miseEnValeur: true,
    vues: 2104,
    clics: 312,
    favoris: 57,
    clicsDetail: { documents: 142, telephone: 96, email: 41, site: 33 },
    publieeLe: "2026-10-02",
    visite: { date: "2026-12-18", heure: "10:00" },
    photos: PIECES,
    documents: documents(5, [55, 35, 27, 13, 7]),
  },
  {
    id: 91455,
    reference: 91455,
    type: "Maison",
    surface: 140,
    titre: "Maison 5 pièces - 140 m²",
    titreLong: "Maison 5 pièces de 140 m² à Gujan-Mestras",
    adresse: "8, allée des Pins",
    codePostal: "33470",
    ville: "Gujan-Mestras",
    audience: { date: "2027-02-05", heure: "10:00" },
    tribunal: "TJ de Bordeaux",
    chambre: "Chambre des saisies immobilières",
    miseAPrix: 150_000,
    visible: false,
    miseEnValeur: false,
    vues: 0,
    clics: 0,
    favoris: 0,
    clicsDetail: { documents: 0, telephone: 0, email: 0, site: 0 },
    publieeLe: "2026-11-12",
    photos: PIECES.slice(0, 6),
    // Le cahier des conditions de vente manque encore (cf. « À faire » du tableau de bord)
    documents: [
      {
        ...DOCUMENTS[1],
        id: "d1",
        ajouteLe: "2026-11-12",
        telechargements: 0,
        anonymisation: "a-verifier",
      },
      { ...DOCUMENTS[2], id: "d2", ajouteLe: "2026-11-12", telechargements: 0 },
    ],
  },
  {
    id: 90988,
    reference: 90988,
    type: "Local commercial",
    surface: 45,
    titre: "Local commercial - 45 m²",
    titreLong: "Local commercial de 45 m² à Sainte-Foy-la-Grande",
    adresse: "3, place du Marché",
    codePostal: "33220",
    ville: "Sainte-Foy-la-Grande",
    audience: { date: "2026-11-13", heure: "14:00" },
    tribunal: "TJ de Libourne",
    chambre: "Chambre des saisies immobilières",
    miseAPrix: 25_000,
    visible: true,
    miseEnValeur: true,
    vues: 876,
    clics: 94,
    favoris: 18,
    clicsDetail: { documents: 51, telephone: 22, email: 12, site: 9 },
    publieeLe: "2026-09-15",
    photos: PIECES.slice(0, 5),
    documents: documents(3, [30, 14, 7]),
  },
  {
    id: 90712,
    reference: 90712,
    type: "Maison",
    surface: 85,
    titre: "Maison 3 pièces - 85 m²",
    titreLong: "Maison 3 pièces de 85 m² à Libourne",
    adresse: "22, rue Gambetta",
    codePostal: "33500",
    ville: "Libourne",
    audience: { date: "2026-10-16", heure: "14:00" },
    tribunal: "TJ de Libourne",
    chambre: "Chambre des saisies immobilières",
    miseAPrix: 60_000,
    visible: true,
    miseEnValeur: true,
    vues: 412,
    clics: 38,
    favoris: 9,
    clicsDetail: { documents: 20, telephone: 9, email: 5, site: 4 },
    publieeLe: "2026-08-21",
    photos: PIECES.slice(0, 7),
    documents: documents(4, [11, 6, 3, 2]),
    resultat: { issue: "adjugee", prix: 98_000 },
  },
];

export async function getAnnonces(): Promise<Annonce[]> {
  return ANNONCES;
}

export async function getAnnonce(id: number): Promise<Annonce | undefined> {
  return ANNONCES.find((a) => a.id === id);
}

export function statutAnnonce(a: Annonce, ref: string): StatutAnnonce {
  if (a.audience.date >= ref) return "a-venir";
  return a.resultat?.issue ?? "audience-passee";
}

export const LIBELLE_STATUT: Record<StatutAnnonce, string> = {
  "a-venir": "À venir",
  "audience-passee": "Audience passée",
  adjugee: "Adjugée",
  reportee: "Reportée",
  "non-requise": "Non requise",
  carence: "Carence",
};

export const jours = joursRestants;

/** Jour en cours à Paris (AAAA-MM-JJ). */
export const aujourdhui = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Paris" });

/** Début de la période des statistiques (30 derniers jours, jour en cours inclus). */
export function debutPeriode(ref: string) {
  return new Date(Date.parse(ref) - 29 * 86_400_000).toISOString().slice(0, 10);
}

const JOUR = 86_400_000;
const estDate = (v: unknown): v is string =>
  typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

export type Periode = { du: string; au: string; jours: number };

/** Période des statistiques choisie dans l'URL (`du`, `au`), par défaut les 30 derniers jours. */
export function periodeChoisie(
  du: string | string[] | undefined,
  au: string | string[] | undefined,
  ref: string,
): Periode {
  let fin = estDate(au) && au <= ref ? au : ref;
  let debut = estDate(du) ? du : debutPeriode(fin);
  if (debut > fin) [debut, fin] = [fin, debut];
  return { du: debut, au: fin, jours: Math.round((Date.parse(fin) - Date.parse(debut)) / JOUR) + 1 };
}

/** Données de démonstration : les compteurs couvrent 30 jours, ramenés à la durée de la période. */
export const surPeriode = (n: number, p: Periode) => Math.round((n * p.jours) / 30);

/* -------------------------------------------------------------------------- */
/* Profil du cabinet                                                           */
/* -------------------------------------------------------------------------- */

export type Visibilite = {
  telephone: boolean;
  fax: boolean;
  email: boolean;
  site: boolean;
  adresse: boolean;
};

export type ProfilCabinet = {
  logo: string;
  presentation: string;
  titre: string;
  qualite: string;
  prenom: string;
  nom: string;
  nomCabinet: string;
  tribunal: string;
  telephone: string;
  fax: string;
  email: string;
  site: string;
  adresse: string;
  codePostal: string;
  ville: string;
  departement: string;
  visibilite: Visibilite;
  emailConnexion: string;
  motDePasseModifieLe: string;
  widget: { actif: boolean; couleur: string; identifiant: string };
  modifieLe: string;
};

export const PROFIL: ProfilCabinet = {
  logo: "D&A",
  presentation:
    "Le cabinet Duval & Associés accompagne depuis 1995 créanciers, particuliers et entreprises dans les saisies immobilières et les ventes aux enchères devant les tribunaux judiciaires de Bordeaux et de Libourne.\n\nNous préparons avec vous votre enchère : lecture du cahier des conditions de vente, calcul des frais, consignation. Nous enchérissons pour votre compte à l'audience, à Bordeaux comme à Libourne.",
  titre: "SCP",
  qualite: "Associés",
  prenom: "Claire",
  nom: "Duval",
  nomCabinet: "Duval & Associés",
  tribunal: "Bordeaux",
  telephone: "05 56 00 17 71",
  fax: "05 56 00 17 70",
  email: "contact@duval-associes.fr",
  site: "www.duval-associes.fr",
  adresse: "12, cours de l'Intendance",
  codePostal: "33000",
  ville: "Bordeaux",
  departement: "Gironde",
  visibilite: {
    telephone: true,
    fax: false,
    email: true,
    site: true,
    adresse: true,
  },
  emailConnexion: "c.duval@duval-associes.fr",
  motDePasseModifieLe: "2026-09-03",
  widget: { actif: true, couleur: "#7C1F2B", identifiant: "duval-associes" },
  modifieLe: "2026-11-12T09:42:00+01:00",
};

export const TITRES = ["SCP", "SELARL", "SELAS", "AARPI", "Maître"];
export const TRIBUNAUX = [
  "Bordeaux",
  "Libourne",
  "Périgueux",
  "Agen",
  "Mont-de-Marsan",
];
export const LONGUEUR_PRESENTATION = 1000;

export async function getProfil(): Promise<ProfilCabinet> {
  return PROFIL;
}

/* -------------------------------------------------------------------------- */
/* Anonymisation                                                               */
/* -------------------------------------------------------------------------- */

export type DonneeDetectee = {
  id: string;
  categorie: string;
  valeur: string;
  occurrences: number;
  masquee: boolean;
};

export type DocumentAAnonymiser = {
  id: string;
  libelle: string;
  annonceId: number;
  bien: string;
  statut: "a-verifier" | "publie";
  publieLe?: string;
  pages: number;
  donnees: DonneeDetectee[];
};

export const DOCUMENTS_ANONYMISATION: DocumentAAnonymiser[] = [
  {
    id: "pv-91455",
    libelle: "Procès-verbal descriptif",
    annonceId: 91455,
    bien: "Maison 5 pièces",
    statut: "a-verifier",
    pages: 6,
    donnees: [
      {
        id: "proprietaire",
        categorie: "Propriétaire saisi",
        valeur: "M. Jean-Marc Lefèvre",
        occurrences: 2,
        masquee: true,
      },
      {
        id: "naissance",
        categorie: "Date et lieu de naissance",
        valeur: "12/03/1971 à Arcachon",
        occurrences: 1,
        masquee: true,
      },
      {
        id: "occupante",
        categorie: "Occupante des lieux",
        valeur: "Mme Sophie Lefèvre",
        occurrences: 1,
        masquee: true,
      },
      {
        id: "telephone",
        categorie: "Téléphone",
        valeur: "06 12 34 56 78",
        occurrences: 1,
        masquee: true,
      },
      {
        id: "commissaire",
        categorie: "Commissaire de justice",
        valeur: "Maître Paul Garnier",
        occurrences: 1,
        masquee: false,
      },
      {
        id: "creancier",
        categorie: "Créancier poursuivant",
        valeur: "Banque Atlantique Sud",
        occurrences: 1,
        masquee: false,
      },
    ],
  },
  {
    id: "ccv-91455",
    libelle: "Cahier des conditions de vente",
    annonceId: 91455,
    bien: "Maison 5 pièces",
    statut: "a-verifier",
    pages: 24,
    donnees: [
      {
        id: "proprietaire",
        categorie: "Propriétaire saisi",
        valeur: "M. Jean-Marc Lefèvre",
        occurrences: 5,
        masquee: true,
      },
      {
        id: "naissance",
        categorie: "Date et lieu de naissance",
        valeur: "12/03/1971 à Arcachon",
        occurrences: 1,
        masquee: true,
      },
      {
        id: "adresse",
        categorie: "Adresse personnelle",
        valeur: "4, rue Jules Ferry, Arcachon",
        occurrences: 1,
        masquee: true,
      },
      {
        id: "creancier",
        categorie: "Créancier poursuivant",
        valeur: "Banque Atlantique Sud",
        occurrences: 3,
        masquee: false,
      },
    ],
  },
  {
    id: "ccv-91377",
    libelle: "Cahier des conditions de vente",
    annonceId: 91377,
    bien: "Appartement T3",
    statut: "publie",
    publieLe: "2026-10-02",
    pages: 18,
    donnees: [
      {
        id: "proprietaire",
        categorie: "Propriétaire saisi",
        valeur: "Mme Hélène Morel",
        occurrences: 4,
        masquee: true,
      },
      {
        id: "creancier",
        categorie: "Créancier poursuivant",
        valeur: "Crédit Mutuel du Sud-Ouest",
        occurrences: 2,
        masquee: false,
      },
    ],
  },
  {
    id: "pv-91377",
    libelle: "Procès-verbal descriptif",
    annonceId: 91377,
    bien: "Appartement T3",
    statut: "publie",
    publieLe: "2026-10-02",
    pages: 5,
    donnees: [
      {
        id: "proprietaire",
        categorie: "Propriétaire saisi",
        valeur: "Mme Hélène Morel",
        occurrences: 2,
        masquee: true,
      },
      {
        id: "commissaire",
        categorie: "Commissaire de justice",
        valeur: "Maître Anne Robin",
        occurrences: 1,
        masquee: false,
      },
    ],
  },
  {
    id: "pv-91204",
    libelle: "Procès-verbal descriptif",
    annonceId: 91204,
    bien: "Maison 4 pièces",
    statut: "publie",
    publieLe: "2026-09-21",
    pages: 7,
    donnees: [
      {
        id: "proprietaire",
        categorie: "Propriétaire saisi",
        valeur: "M. Louis Bernard",
        occurrences: 3,
        masquee: true,
      },
      {
        id: "commissaire",
        categorie: "Commissaire de justice",
        valeur: "Maître Paul Garnier",
        occurrences: 1,
        masquee: false,
      },
    ],
  },
];
