import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { draftMode } from "next/headers";

import { ArticleCard } from "@/components/ArticleCard";
import { Newsletter } from "@/components/Newsletter";
import { PageHeading } from "@/components/PageHeading";
import { JsonLd } from "@/components/JsonLd";
import { formatDate } from "@/lib/format";
import type { Article } from "@/lib/types";
import { construireMetadata, ID_ORGANISATION, resumer, urlAbsolue } from "@/lib/seo";
import { getArticle, getArticles, getArticlesLies } from "@/lib/ventes";

export async function generateStaticParams() {
  return (await getArticles()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const article = await getArticle((await params).slug);
  if (!article) return {};
  return construireMetadata({
    titre: article.titreSeo || article.titre,
    description: resumer(article.description || article.extrait),
    chemin: `/blog/${article.slug}`,
    image: article.image,
    type: "article",
    publie: article.date,
    noindex: article.noindex || (article.etat !== undefined && article.etat !== "publie"),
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
    ...(article.dateModification && { dateModified: article.dateModification }),
    inLanguage: "fr-FR",
    articleSection: article.categorie,
    mainEntityOfPage: urlAbsolue(`/blog/${article.slug}`),
    ...(article.image && { image: [urlAbsolue(article.image)] }),
    author: { "@id": ID_ORGANISATION },
    publisher: { "@id": ID_ORGANISATION },
  };

  const { isEnabled: apercu } = await draftMode();

  return (
    <>
      {apercu && <BandeauApercu etat={article.etat} />}
      <JsonLd donnees={donneesStructurees} />
      <PageHeading titre={article.titre} miettes={[{ href: "/blog", label: "Blog" }, { label: article.titre }]} />

      <article className="container-site max-w-3xl py-12">
        <div className="mb-8 flex flex-wrap items-center gap-3 text-sm text-muted">
          <Link
            href={`/blog?categorie=${encodeURIComponent(article.categorieSlug ?? article.categorie)}`}
            className="rounded-full bg-brand-soft px-3 py-1 font-display text-xs font-semibold text-brand hover:bg-brand hover:text-white"
          >
            {article.categorieCourte}
          </Link>
          {article.date ? <time dateTime={article.date}>Publié le {formatDate(article.date)}</time> : <span>Date de publication non fixée</span>}
          {article.auteur && <span>par {article.auteur}</span>}
          {article.tempsLecture && <span>· {article.tempsLecture} min de lecture</span>}
        </div>

        {article.image && (
          <Image
            src={article.image}
            alt={article.imageAlt || article.titre}
            width={1600}
            height={900}
            priority
            sizes="(min-width: 768px) 768px, 100vw"
            className="mb-10 aspect-[16/9] w-full rounded-2xl object-cover"
          />
        )}

        {/* Contenu rédigé dans le CMS du back office (HTML nettoyé à l'enregistrement : source de confiance) */}
        <div className="prose-article" dangerouslySetInnerHTML={{ __html: article.contenuHtml }} />
      </article>

      {lies.length > 0 && (
        <section className="bg-surface py-16">
          <div className="container-site">
            <h2 className="section-title mb-8 text-center">À lire aussi</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {lies.map((a) => (
                <ArticleCard key={a.slug} article={a} />
              ))}
            </div>
          </div>
        </section>
      )}

      <Newsletter />
    </>
  );
}

/** Bandeau du mode aperçu (ouvert depuis le back office) */
function BandeauApercu({ etat }: { etat?: Article["etat"] }) {
  const libelle = etat === "brouillon" ? "Brouillon" : etat === "programme" ? "Article programmé" : "Article publié";
  return (
    <div role="status" className="sticky top-0 z-50 bg-ink text-white">
      <div className="container-site flex flex-wrap items-center justify-between gap-3 py-2.5 text-sm">
        <p>
          <span className="mr-2 rounded bg-brand px-2 py-0.5 text-xs font-semibold">Aperçu</span>
          {libelle} · version enregistrée dans le back office, visible de vous seul.
        </p>
        {/* Formulaire plutôt que lien : un lien serait préchargé et quitterait l'aperçu tout seul */}
        <form method="GET" action="/api/apercu/fin">
          <button type="submit" className="font-semibold underline underline-offset-2 hover:text-brand-light">
            Quitter l&apos;aperçu
          </button>
        </form>
      </div>
    </div>
  );
}
