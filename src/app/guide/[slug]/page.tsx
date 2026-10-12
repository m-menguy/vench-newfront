import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/JsonLd";
import { PageHeading } from "@/components/PageHeading";
import { SommaireGuide } from "@/components/SommaireGuide";
import { guide, ordreGuide } from "@/data/editorial";
import { construireMetadata, ID_ORGANISATION, resumer, texteBrut, urlAbsolue } from "@/lib/seo";

const trouver = (slug: string) => guide.pages.find((p) => p.slug === slug);

export function generateStaticParams() {
  return guide.pages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guide/[slug]">): Promise<Metadata> {
  const page = trouver((await params).slug);
  if (!page) return {};
  return construireMetadata({
    titre: page.titre,
    description: resumer(page.description || texteBrut(page.contenuHtml)),
    chemin: `/guide/${page.slug}`,
    type: "article",
  });
}

export default async function PageGuide({ params }: PageProps<"/guide/[slug]">) {
  const page = trouver((await params).slug);
  if (!page) notFound();

  const i = ordreGuide.findIndex((e) => e.slug === page.slug);
  const precedente = i > 0 ? ordreGuide[i - 1] : undefined;
  const suivante = i < ordreGuide.length - 1 ? ordreGuide[i + 1] : undefined;

  const donneesStructurees = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: page.titre,
    description: resumer(page.description || texteBrut(page.contenuHtml), 300),
    inLanguage: "fr-FR",
    mainEntityOfPage: urlAbsolue(`/guide/${page.slug}`),
    author: { "@id": ID_ORGANISATION },
    publisher: { "@id": ID_ORGANISATION },
    isPartOf: { "@type": "CreativeWorkSeries", name: "Guide des ventes aux enchères immobilières", url: urlAbsolue("/guide") },
  };

  return (
    <>
      <JsonLd donnees={donneesStructurees} />
      <PageHeading titre={page.titre} miettes={[{ href: "/guide", label: "Guide" }, { label: page.titre }]} />

      <div className="container-site grid gap-12 py-12 lg:grid-cols-[280px_1fr]">
        <aside className="order-2 lg:order-1">
          <div className="lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
            <SommaireGuide actif={page.slug} />
          </div>
        </aside>

        <div className="order-1 max-w-3xl min-w-0 lg:order-2">
          <article className="prose-article" dangerouslySetInnerHTML={{ __html: page.contenuHtml }} />

          <nav aria-label="Pages du guide" className="mt-14 grid gap-4 border-t border-line pt-8 sm:grid-cols-2">
            {precedente && (
              <Link href={`/guide/${precedente.slug}`} className="group rounded-2xl border border-line/70 p-5 transition-colors hover:border-brand">
                <span className="text-xs text-muted">← Précédent</span>
                <span className="mt-1 block font-display font-semibold group-hover:text-brand">{precedente.libelle}</span>
              </Link>
            )}
            {suivante && (
              <Link href={`/guide/${suivante.slug}`} className="group rounded-2xl border border-line/70 p-5 text-right transition-colors hover:border-brand sm:col-start-2">
                <span className="text-xs text-muted">Suivant →</span>
                <span className="mt-1 block font-display font-semibold group-hover:text-brand">{suivante.libelle}</span>
              </Link>
            )}
          </nav>
        </div>
      </div>
    </>
  );
}
