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

## Blog (CMS du back office)

Les articles sont rédigés dans le back office (`vench-newback`, menu Blog) et lus via son API (`src/lib/blog.ts`,
cache `"use cache"` avec le tag `blog`, 1 h). Le back office vide ce cache à chaque publication (`/api/revalidation`)
et ouvre les aperçus en mode brouillon (`/api/apercu`). Les images de la médiathèque sont servies sous `/medias/`
(réécriture vers le back office). Si le CMS est injoignable, le site affiche les articles importés (`src/data/articles.json`).

| Variable | Rôle |
| --- | --- |
| `CMS_URL` | Adresse du back office (`http://localhost:3001` en développement) — obligatoire en production |
| `CMS_SECRET` | Même valeur que dans le back office (`vench-cms-dev` en développement) |

## Charte

Couleurs et police déclarées dans `src/app/globals.css` (`brand` #ef7d00, `ink` #222, Work Sans),
ainsi que les classes utilitaires `btn-primary`, `btn-outline`, `field`, `container-site`…

## À faire

- Brancher `src/lib/ventes.ts` sur l'API / la base (garder `"use cache"` + `cacheLife`).
- Authentification, abonnement / paiement, alertes, favoris.
- Contenus éditoriaux (FAQ, guide, glossaire, mentions légales…).
- Fiche vente : carte, PLU / carte parcellaire (abonnés), calcul des frais.
- Redirections 301 depuis les anciennes URL `*.html`.
