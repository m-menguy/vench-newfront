// Fiche du cabinet d'avocats affichée sur les fiches de vente (alimentée par le profil du cabinet).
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
  nom: "SCP Duval & Associés",
  barreau: "Bordeaux",
  description:
    "Le cabinet Duval & Associés accompagne depuis 1995 créanciers, particuliers et entreprises dans les saisies immobilières et les ventes aux enchères devant les tribunaux judiciaires de Bordeaux et de Libourne.",
  domaines: [
    "Saisie immobilière",
    "Licitation",
    "Enchères pour le compte d'acquéreurs",
  ],
  adresse: "12, cours de l'Intendance",
  codePostal: "33000",
  ville: "Bordeaux",
  email: "contact@duval-associes.fr",
  telephone: "05 56 00 17 71",
  siteWeb: "https://www.duval-associes.fr",
  avocats: [
    {
      nom: "Claire Duval",
      fonction: "Associé",
      email: "c.duval@duval-associes.fr",
      telephone: "05 56 00 17 72",
    },
    {
      nom: "Thomas Leroy",
      fonction: "Collaborateur",
      email: "t.leroy@duval-associes.fr",
    },
  ],
};

export async function getCabinet(): Promise<Cabinet> {
  return DEMO;
}
