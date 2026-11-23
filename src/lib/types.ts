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

/** Catégorie du blog (gérée dans le CMS du back office) */
export type CategorieArticle = {
  slug: string;
  libelle: string;
  /** Libellé des étiquettes (cartes d'articles) */
  libelleCourt: string;
  description: string;
  /** Nombre d'articles publiés */
  articles?: number;
};

/** Article du blog, au format de l'API du CMS (vench-newback) */
export type Article = {
  slug: string;
  titre: string;
  /** Titre pour les moteurs de recherche */
  titreSeo?: string;
  /** Libellé complet de la catégorie */
  categorie: string;
  categorieSlug?: string;
  categorieCourte: string;
  /** Date de publication ISO (AAAA-MM-JJ) */
  date: string;
  /** Date et heure de publication (heure de Paris, AAAA-MM-JJTHH:MM) */
  datePublication?: string;
  /** Dernière modification (ISO) */
  dateModification?: string;
  auteur?: string;
  /** Meta description */
  description: string;
  extrait: string;
  image?: string;
  imageAlt?: string;
  /** URL sur l'ancien site, pour les redirections 301 */
  ancienneUrl?: string;
  misEnAvant?: boolean;
  noindex?: boolean;
  /** Temps de lecture estimé, en minutes */
  tempsLecture?: number;
  /** « brouillon » ou « programme » en mode aperçu */
  etat?: "publie" | "programme" | "brouillon";
  /** Corps de l'article (HTML) */
  contenuHtml: string;
};
