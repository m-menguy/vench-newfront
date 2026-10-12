# Vench — nouveau front

Refonte de [vench.fr](https://www.vench.fr) : Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS v4.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build de production
npm run lint
```

## Structure

```
src/
  app/                      Routes (App Router)
    page.tsx                Accueil : recherche, sélection de la semaine, étapes, départements, blog, partenaires
    ventes/                 Liste filtrable (?q, region, departement, type, tribunal, prixMax, occupation, tri)
    ventes/[slug]/          Fiche vente
    calendrier/             Ventes groupées par date d'audience et tribunal
    resultats/              Ventes adjugées
    blog/, blog/[slug]/     Actualités
    departements/[slug]/    Ventes par département
    tribunaux/, faq/, contact/, mon-compte/, abonnement/, … pages éditoriales
    actions.ts              Server Actions (newsletter, contact) — à brancher
  components/               Header, Footer, VenteCard, FiltresVentes, SearchForm, PageHeading…
  data/                     Référentiel (départements, TJ, régions, types) + ventes/articles de démo
  lib/
    ventes.ts               Couche d'accès aux données — point unique à remplacer par l'API
    types.ts, format.ts, site.ts (navigation, liens du footer)
public/img/                 Logos, pictos, photos de démo
```

## Charte

Couleurs et police déclarées dans `src/app/globals.css` (`brand` #ef7d00, `ink` #222, Work Sans),
ainsi que les classes utilitaires `btn-primary`, `btn-outline`, `field`, `container-site`…

## À faire

- Brancher `src/lib/ventes.ts` sur l'API / la base (garder `"use cache"` + `cacheLife`).
- Authentification, abonnement / paiement, alertes, favoris.
- Contenus éditoriaux (FAQ, guide, glossaire, mentions légales…).
- Fiche vente : carte, PLU / carte parcellaire (abonnés), calcul des frais.
- Redirections 301 depuis les anciennes URL `*.html`.
