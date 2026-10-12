import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ArticleCard, libelleCategorie } from "@/components/ArticleCard";
import { Newsletter } from "@/components/Newsletter";
import { PageHeading } from "@/components/PageHeading";
import { JsonLd } from "@/components/JsonLd";
import { formatDate } from "@/lib/format";
import { construireMetadata, ID_ORGANISATION, resumer, urlAbsolue } from "@/lib/seo";
import { getArticle, getArticles, getArticlesLies } from "@/lib/ventes";

export async function generateStaticParams() {
  return (await getArticles()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const article = await getArticle((await params).slug);
  if (!article) return {};
  return construireMetadata({
    titre: article.titre,
    description: resumer(article.description || article.extrait),
    chemin: `/blog/${article.slug}`,
    image: article.image,
    type: "article",
    publie: article.date,
  });
}

export default async function ArticlePage({ params }: PageProps<"/blog/[slug]">) {
  const article = await getArticle((await params).slug);
  if (!article) notFound();
  const lies = await getArticlesLies(article);

  const donneesStructurees = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.titre,
    description: resumer(article.description || article.extrait, 300),
    datePublished: article.date,
    inLanguage: "fr-FR",
    articleSection: article.categorie,
    mainEntityOfPage: urlAbsolue(`/blog/${article.slug}`),
    ...(article.image && { image: [urlAbsolue(article.image)] }),
    author: { "@id": ID_ORGANISATION },
    publisher: { "@id": ID_ORGANISATION },
  };

  return (
    <>
      <JsonLd donnees={donneesStructurees} />
      <PageHeading titre={article.titre} miettes={[{ href: "/blog", label: "Blog" }, { label: article.titre }]} />

      <article className="container-site max-w-3xl py-12">
        <div className="mb-8 flex flex-wrap items-center gap-3 text-sm text-muted">
          <Link
            href={`/blog?categorie=${encodeURIComponent(article.categorie)}`}
            className="rounded-full bg-brand-soft px-3 py-1 font-display text-xs font-semibold text-brand hover:bg-brand hover:text-white"
          >
            {libelleCategorie[article.categorie]}
          </Link>
          <time dateTime={article.date}>Publié le {formatDate(article.date)}</time>
        </div>

        {article.image && (
          <Image
            src={article.image}
            alt={article.titre}
            width={1600}
            height={900}
            priority
            sizes="(min-width: 768px) 768px, 100vw"
            className="mb-10 aspect-[16/9] w-full rounded-2xl object-cover"
          />
        )}

        {/* Contenu importé et nettoyé depuis l'ancien site (source de confiance) */}
        <div className="prose-article" dangerouslySetInnerHTML={{ __html: article.contenuHtml }} />
      </article>

      {lies.length > 0 && (
        <section className="bg-surface py-16">
          <div className="container-site">
            <h2 className="section-title mb-8 text-center">À lire aussi</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {lies.map((a, i) => (
                <ArticleCard key={a.slug} article={a} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      <Newsletter />
    </>
  );
}
