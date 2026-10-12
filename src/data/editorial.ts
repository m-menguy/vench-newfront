import donnees from "./editorial.json";

// Contenus éditoriaux importés de vench.fr (HTML nettoyé). À terme : CMS.

export type PageEditoriale = { titre: string; accroche: string; description: string; contenuHtml: string };
export type QuestionFaq = { question: string; reponseHtml: string };
export type VideoFaq = { titre: string; youtubeId: string; texteHtml: string };
export type TermeGlossaire = { terme: string; slug: string; definitionHtml: string };
export type PageGuide = { slug: string; titre: string; description: string; ancienneUrl: string; contenuHtml: string };
export type EntreeSommaire = { slug: string; libelle: string };
export type ChapitreGuide = EntreeSommaire & { pages: EntreeSommaire[] };
export type Avantage = { texte: string; statut: "inclus" | "exclu" | "autre" };
export type Formule = { perimetre: string; offres: { prixAnnuel: number; nom: string; avantages: Avantage[] }[] };

export const pagesEditoriales = donnees.pages as Record<
  "qui-sommes-nous" | "guide" | "mentions-legales" | "informations-cookies" | "services-professionnels" | "deposer-une-annonce",
  PageEditoriale
>;
export const faq = donnees.faq as { videos: VideoFaq[]; questions: QuestionFaq[] };
export const glossaire = donnees.glossaire as TermeGlossaire[];
export const formulesAbonnement = donnees.abonnements.formules as Formule[];
export const guide = donnees.guide as { pilier: EntreeSommaire; sommaire: ChapitreGuide[]; pages: PageGuide[] };

/** Ordre de lecture du guide : pilier, puis chaque chapitre suivi de ses pages. */
export const ordreGuide: EntreeSommaire[] = [
  guide.pilier,
  ...guide.sommaire.flatMap((c) => [{ slug: c.slug, libelle: c.libelle }, ...c.pages]),
];
