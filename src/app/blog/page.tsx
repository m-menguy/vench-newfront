import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ArticleCard } from "@/components/ArticleCard";
import { ArticleUne } from "@/components/ArticleUne";
import { GrilleVentesSkeleton } from "@/components/GrilleVentes";
import { PageHeading } from "@/components/PageHeading";
import { construireMetadata } from "@/lib/seo";
import { getArticles, getCategoriesArticles } from "@/lib/ventes";

export const metadata: Metadata = construireMetadata({
  titre: "Blog : actualités et conseils sur les ventes aux enchères immobilières",
  description:
    "Actualités, conseils et guides pratiques sur les ventes aux enchères immobilières judiciaires : saisie, licitation, frais, fiscalité, financement, surenchère.",
  chemin: "/blog",
});

export default function BlogPage({ searchParams }: PageProps<"/blog">) {
  return (
    <>
      <PageHeading titre="Actualités des ventes aux enchères" sousTitre="Conseils et guides pratiques" miettes={[{ label: "Blog" }]} />
      <Suspense fallback={<div className="container-site py-10"><GrilleVentesSkeleton /></div>}>
        <ListeArticles searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ListeArticles({ searchParams }: Pick<PageProps<"/blog">, "searchParams">) {
  const brut = (await searchParams).categorie;
  const categories = (await getCategoriesArticles()).filter((c) => c.articles !== 0);
  // Les anciens liens utilisaient le libellé complet de la catégorie : les deux sont acceptés
  const categorie = categories.find((c) => c.slug === brut || c.libelle === brut);
  const articles = await getArticles({ categorie: categorie?.slug });
  // Article à la une : le plus récent marqué « à la une » dans le back office (page non filtrée)
  const une = categorie ? undefined : articles.find((a) => a.misEnAvant);
  const suite = une ? articles.filter((a) => a !== une) : articles;

  const filtres = [{ label: "Tous", href: "/blog", actif: !categorie }].concat(
    categories.map((c) => ({
      label: c.libelleCourt,
      href: `/blog?categorie=${encodeURIComponent(c.slug)}`,
      actif: c.slug === categorie?.slug,
    })),
  );

  return (
    <div className="container-site py-12">
      <nav aria-label="Catégories" className="mb-10 flex flex-wrap justify-center gap-2">
        {filtres.map((f) => (
          <Link
            key={f.href}
            href={f.href}
            aria-current={f.actif ? "page" : undefined}
            className={`rounded-full px-4 py-2 font-display text-sm font-semibold transition-colors ${
              f.actif ? "bg-brand text-white" : "bg-surface text-ink hover:bg-brand-soft hover:text-brand"
            }`}
          >
            {f.label}
          </Link>
        ))}
      </nav>
      <p className="mb-6 text-sm text-muted">
        {articles.length} article{articles.length > 1 ? "s" : ""}
      </p>
      {categorie?.description && <p className="mx-auto -mt-4 mb-10 max-w-2xl text-center text-muted">{categorie.description}</p>}
      {une && <ArticleUne article={une} />}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {suite.map((a) => (
          <ArticleCard key={a.slug} article={a} />
        ))}
      </div>
    </div>
  );
}
