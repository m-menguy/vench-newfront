// Grille tarifaire du tunnel « Débloquer cette vente ».
// Prix de la page « Les formules Vench ».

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
    prix: { departement: { mois: 5.9, annee: 49.9 }, france: { mois: 17.9, annee: 167.9 } },
  },
  {
    id: "investisseur",
    nom: "Investisseur",
    resume: "+ résultats d'adjudication et historique des prix",
    badge: "Le plus choisi",
    prix: { departement: { mois: 9.9, annee: 86.9 }, france: { mois: 26.9, annee: 249.9 } },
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

/** Ce que l'on économise à l'année par rapport à 12 mois au mois. */
export function economieAnnuelle(id: IdFormule, zone: Zone) {
  return Math.round((prixFormule(id, zone, "mois") * 12 - prixFormule(id, zone, "annee")) * 100) / 100;
}

/** Meilleure réduction de l'annuel sur le mensuel, en % arrondi à l'inférieur (« jusqu'à 29 % moins cher »). */
export const reductionAnnuelleMax = Math.floor(
  Math.max(
    ...(["essentiel", "investisseur"] as const).flatMap((id) =>
      (["departement", "france"] as const).map(
        (zone) => (economieAnnuelle(id, zone) / (prixFormule(id, zone, "mois") * 12)) * 100,
      ),
    ),
  ),
);

/** Pass 1 annonce avec le résultat d'adjudication de la vente */
export const PRIX_PASS_RESULTAT = 30;

/** Prix d'appel affiché sur la fiche : la formule la moins chère, au mois, sur un département. */
export const prixDAppel = prixFormule("essentiel", "departement", "mois");

/** Ce que l'abonnement débloque sur une fiche (le reste est visible par tous). */
export const contenusReserves = [
  "Adresse exacte du bien",
  "Commissaire de justice qui organise la visite, et son téléphone",
  "Documents de la vente, dès que l'avocat les transmet",
  "Coordonnées de l'avocat et demande d'informations",
  "Trouver un avocat pour enchérir",
  "Statistiques de l'annonce",
  "Plan cadastral et informations PLU",
  "Calcul des frais d'adjudication",
];

const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
/** 5.9 -> « 5,90 € », 20 -> « 20 € » */
export const formatEuros = (n: number) => (Number.isInteger(n) ? `${n} €` : euros.format(n));
