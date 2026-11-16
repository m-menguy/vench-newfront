import type { Region, TypeDeBien } from "@/data/referentiel";

export type TypeVente = "tribunal" | "notaire";

/** Résultat affiché pour une vente passée */
export type StatutResultat = "adjugee" | "surenchere" | "non-requise" | "carence" | "reportee" | "attente";

export type Occupation = "Libre" | "Occupé" | "Loué" | "Non renseigné";

export type Visite = {
  /** Date ISO (AAAA-MM-JJ) */
  date: string;
  debut: string;
  fin: string;
};

export type Avocat = {
  nom: string;
  adresse: string;
  email?: string;
  siteWeb?: string;
};

export type DocumentVente = {
  libelle: string;
  url: string;
};

export type Vente = {
  id: number;
  slug: string;
  titre: string;
  type: TypeDeBien;
  surface?: number;
  description: string;
  ville: string;
  codePostal: string;
  departementCode: string;
  region: Region;
  /** Code du tribunal (cf. `tribunaux` dans le référentiel) */
  tribunalCode: string;
  nature: string;
  /** Vente judiciaire à l'audience du tribunal, ou adjudication chez un notaire */
  typeVente: TypeVente;
  /** Date ISO (AAAA-MM-JJ) */
  dateVente: string;
  heureVente: string;
  miseAPrix: number;
  /** Renseigné une fois la vente adjugée */
  prixAdjudication?: number;
  /** Issue d'une audience passée sans adjudication */
  issue?: "non-requise" | "carence" | "reportee";
  visites: Visite[];
  occupation: Occupation;
  image?: string;
  documents: DocumentVente[];
  avocat: Avocat;
  datePublication: string;
  /** Journal d'annonces légales où la vente a été publiée */
  source?: { journal: string; editeur?: string };
  /** Réservé aux abonnés : description masquée pour les visiteurs */
  reserveeAbonnes?: boolean;
};

export type CategorieArticle =
  "Guide des ventes aux enchères immobilières" | "Actualités" | "Zoom sur les enchères régionales";

export type Article = {
  slug: string;
  titre: string;
  categorie: CategorieArticle;
  /** Date ISO (AAAA-MM-JJ) */
  date: string;
  /** Meta description */
  description: string;
  extrait: string;
  image?: string;
  /** URL sur l'ancien site, pour les redirections 301 */
  ancienneUrl: string;
  /** Corps de l'article (HTML nettoyé à l'import) */
  contenuHtml: string;
};
