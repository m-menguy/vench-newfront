export const site = {
  nom: "Vench",
  baseline: "Le site des ventes aux enchères immobilières en France",
  description:
    "Toutes les ventes aux enchères immobilières judiciaires en France : annonces certifiées, calendrier des audiences, résultats d'adjudication et guides.",
  url: "https://www.vench.fr",
};

/** Back office des avocats (projet vench-newback). À renseigner par environnement. */
export const urlEspaceAvocats = process.env.NEXT_PUBLIC_URL_ESPACE_AVOCATS ?? "http://localhost:3001";

/** Chiffres clés affichés dans le menu et le bandeau d'accueil (à brancher sur l'API). */
export const chiffresCles = {
  ventesAVenir: 545,
  tribunaux: 160,
  resultats: 164_000,
};

export const navigation = {
  /** Sous-menu « Ventes à venir » */
  ventes: [
    {
      href: "/ventes",
      label: "Rechercher une vente",
      description: "Lieu, tribunal, date d'audience, type de bien",
      icone: "recherche",
    },
    {
      href: "/calendrier",
      label: "Calendrier des audiences",
      description: "Les jours de vente, par tribunal ou par département",
      icone: "calendrier",
    },
  ],
  liens: [
    { href: "/resultats", label: "Résultats" },
    { href: "/guide", label: "Comprendre les enchères" },
    { href: "/abonnement", label: "Tarifs" },
  ],
} as const;

export const footerLinks = {
  vench: [
    { href: "/contact", label: "Contact" },
    { href: "/qui-sommes-nous", label: "Qui sommes-nous ?" },
    { href: "/mentions-legales", label: "Mentions légales" },
    { href: "/informations-cookies", label: "Informations cookies" },
  ],
  partenairesPresse: [
    { href: "https://www.petitesaffiches.fr", label: "Petites Affiches des Alpes-Maritimes" },
    { href: "https://www.affiches-parisiennes.com", label: "Affiches Parisiennes" },
    { href: "https://www.nouvellespublications.com", label: "Les Nouvelles Publications" },
    { href: "https://www.le-tout-lyon.fr", label: "Tout Lyon" },
  ],
  partenairesMetier: [
    { href: "https://www.immolegal.com", label: "Immolegal" },
    { href: "https://www.ferrari.fr", label: "Agence Ferrari & Cie" },
    { href: "https://www.claude-et-goy.com", label: "Claude & Goy" },
    { href: "https://www.publilegal.fr", label: "Publilegal" },
    { href: "https://www.legal2digital.fr", label: "Legal2digital" },
  ],
  pros: [
    { href: "/contact", label: "Demande d'information" },
    { href: "/deposer-une-annonce", label: "Déposer une annonce" },
    { href: "/services-professionnels", label: "Nos services" },
    { href: "/contact", label: "Avocats des ventes - se faire référencer" },
  ],
  decouvrir: [
    { href: "/guide", label: "Guide des ventes aux enchères" },
    { href: "/faq", label: "FAQ" },
    { href: "/tribunaux", label: "Annuaire tribunaux" },
    { href: "/glossaire", label: "Glossaire" },
  ],
};
