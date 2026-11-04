// Grille tarifaire du tunnel « Débloquer cette vente ».
// TODO : prix à valider (départements repris de la maquette ; France entière et tarifs annuels provisoires).

export type IdFormule = "essentiel" | "investisseur" | "pass";
export type Zone = "departement" | "france";
export type Rythme = "mois" | "annee";

type Tarifs = Record<Zone, Record<Rythme, number>>;

export const formules: {
  id: IdFormule;
  nom: string;
  resume: string;
  badge?: string;
  /** Prix unique du pass, ou tarifs des abonnements */
  prix: number | Tarifs;
}[] = [
  {
    id: "essentiel",
    nom: "L'Essentiel",
    resume: "Fiches complètes, documents et alertes",
    prix: { departement: { mois: 5.9, annee: 59 }, france: { mois: 14.9, annee: 149 } },
  },
  {
    id: "investisseur",
    nom: "Investisseur",
    resume: "+ résultats d'adjudication et historique des prix",
    badge: "Le plus choisi",
    prix: { departement: { mois: 9.9, annee: 99 }, france: { mois: 24.9, annee: 249 } },
  },
  {
    id: "pass",
    nom: "Pass 1 annonce",
    resume: "Cette vente seulement, sans renouvellement",
    prix: 20,
  },
];

export function prixFormule(id: IdFormule, zone: Zone, rythme: Rythme) {
  const p = formules.find((f) => f.id === id)!.prix;
  return typeof p === "number" ? p : p[zone][rythme];
}

/** Prix d'appel affiché sur la fiche : la formule la moins chère, au mois, sur un département. */
export const prixDAppel = prixFormule("essentiel", "departement", "mois");

/** Ce que l'abonnement débloque sur une fiche (le reste est visible par tous). */
export const contenusReserves = [
  "Adresse exacte et carte parcellaire",
  "Description complète et cahier des conditions de vente",
  "Coordonnées de l'avocat poursuivant",
  "Calcul détaillé des frais d'achat",
];

const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
/** 5.9 -> « 5,90 € », 20 -> « 20 € » */
export const formatEuros = (n: number) => (Number.isInteger(n) ? `${n} €` : euros.format(n));
