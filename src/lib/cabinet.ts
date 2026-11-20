// Fiche du cabinet d'avocats, renseignée depuis l'espace professionnel.
// TODO : lire et enregistrer via l'API du back office (données de démonstration en attendant).

export type AvocatCabinet = {
  nom: string;
  fonction: string;
  email?: string;
  telephone?: string;
};

export type Cabinet = {
  nom: string;
  barreau: string;
  description: string;
  domaines: string[];
  adresse: string;
  codePostal: string;
  ville: string;
  email: string;
  telephone: string;
  siteWeb?: string;
  avocats: AvocatCabinet[];
};

export const DOMAINES = [
  "Saisie immobilière",
  "Licitation",
  "Liquidation judiciaire",
  "Enchères pour le compte d'acquéreurs",
  "Droit immobilier",
  "Droit de la copropriété",
  "Droit bancaire",
  "Successions",
];

export const FONCTIONS = [
  "Associé",
  "Collaborateur",
  "Avocat",
  "Juriste",
  "Assistant",
];

export const LONGUEUR_DESCRIPTION = 800;

const DEMO: Cabinet = {
  nom: "Cabinet Dupont & Associés",
  barreau: "Créteil",
  description:
    "Le cabinet accompagne les créanciers et les acquéreurs dans les ventes aux enchères immobilières devant les tribunaux judiciaires d'Île-de-France : saisies immobilières, licitations et enchères pour le compte de particuliers comme d'investisseurs.",
  domaines: [
    "Saisie immobilière",
    "Licitation",
    "Enchères pour le compte d'acquéreurs",
  ],
  adresse: "12 avenue du Général de Gaulle",
  codePostal: "94000",
  ville: "Créteil",
  email: "contact@dupont-avocats.fr",
  telephone: "01 23 45 67 89",
  siteWeb: "https://www.dupont-avocats.fr",
  avocats: [
    {
      nom: "Alain Dupont",
      fonction: "Associé",
      email: "a.dupont@dupont-avocats.fr",
      telephone: "01 23 45 67 80",
    },
    {
      nom: "Claire Martin",
      fonction: "Collaborateur",
      email: "c.martin@dupont-avocats.fr",
    },
  ],
};

export async function getCabinet(): Promise<Cabinet> {
  return DEMO;
}
