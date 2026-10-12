import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ArticleCard, libelleCategorie } from "@/components/ArticleCard";
import { GrilleVentesSkeleton } from "@/components/GrilleVentes";
import { PageHeading } from "@/components/PageHeading";
import { categoriesArticles } from "@/data/articles";
import { construireMetadata } from "@/lib/seo";
import { getArticles } from "@/lib/ventes";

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
  const categorie = categoriesArticles.find((c) => c === brut);
  const articles = await getArticles({ categorie });

  const filtres = [{ label: "Tous", href: "/blog", actif: !categorie }].concat(
    categoriesArticles.map((c) => ({
      label: libelleCategorie[c],
      href: `/blog?categorie=${encodeURIComponent(c)}`,
      actif: c === categorie,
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
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((a, i) => (
          <ArticleCard key={a.slug} article={a} index={i} />
        ))}
      </div>
    </div>
  );
}
