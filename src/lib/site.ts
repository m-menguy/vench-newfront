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
  resultats: 164_655,
  /** Part des résultats publiés dans les 3 jours suivant l'audience, en %. */
  resultatsSous3Jours: 85,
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
  ventes: [
    { href: "/ventes", label: "Ventes à venir" },
    { href: "/calendrier", label: "Calendrier des audiences" },
    { href: "/calendrier?par=departement", label: "Par département" },
    { href: "/tribunaux", label: "Par tribunal" },
    { href: "/resultats", label: "Résultats" },
  ],
  comprendre: [
    { href: "/guide", label: "Guide des enchères" },
    { href: "/faq", label: "Questions fréquentes" },
    { href: "/glossaire", label: "Glossaire" },
    { href: "/blog", label: "Blog" },
  ],
  pros: [
    { href: "/deposer-une-annonce", label: "Publier une vente" },
    { href: "/services-professionnels", label: "Devenir avocat partenaire" },
    { href: "/avocats", label: "Avocats" },
    { href: "/tribunaux", label: "Tribunaux" },
  ],
  vench: [
    { href: "/qui-sommes-nous", label: "Qui sommes-nous" },
    { href: "/abonnement", label: "Tarifs" },
    { href: "/contact", label: "Contact" },
  ],
  legal: [
    { href: "/mentions-legales", label: "Mentions légales" },
    { href: "/confidentialite", label: "Confidentialité" },
    { href: "/cgv", label: "CGV" },
    { href: "/informations-cookies", label: "Cookies" },
  ],
  /** Utilisé par la page abonnement (offre professionnels). */
  partenairesMetier: [
    { href: "https://www.immolegal.com", label: "Immolegal" },
    { href: "https://www.ferrari.fr", label: "Agence Ferrari & Cie" },
    { href: "https://www.claude-et-goy.com", label: "Claude & Goy" },
    { href: "https://www.publilegal.fr", label: "Publilegal" },
    { href: "https://www.legal2digital.fr", label: "Legal2digital" },
  ],
};
