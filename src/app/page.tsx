import Link from "next/link";

import { ArticleCard } from "@/components/ArticleCard";
import { HeroRecherche } from "@/components/HeroRecherche";
import { DepartementsParRegion, type ResultatVente } from "@/components/DepartementsParRegion";
import { Newsletter } from "@/components/Newsletter";
import { Parcours } from "@/components/Parcours";
import { Presentation } from "@/components/Presentation";
import { SelectionSemaine } from "@/components/SelectionSemaine";
import { construireMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { getArticles, getSelectionDeLaSemaine, getVentesAdjugees, getVentesAVenir } from "@/lib/ventes";

export const metadata = construireMetadata({
  titre: "Vench – Ventes aux enchères immobilières judiciaires en France",
  titreAbsolu: true,
  description: site.description,
  chemin: "/",
});

export default async function Home() {
  const [toutes, selection, articles, adjugees, adjugeesSemaine] = await Promise.all([
    getVentesAVenir(),
    getSelectionDeLaSemaine(),
    getArticles({ limite: 3 }),
    getVentesAdjugees(),
    getVentesAdjugees({ depuisJours: 7 }),
  ]);

  const ventesParDepartement: Record<string, number> = {};
  for (const v of toutes) ventesParDepartement[v.departementCode] = (ventesParDepartement[v.departementCode] ?? 0) + 1;

  // Résultats (prix d'adjudication) par département, transmis à la carte
  const resultatsParDepartement: Record<string, ResultatVente[]> = {};
  for (const v of adjugees) {
    (resultatsParDepartement[v.departementCode] ??= []).push({
      slug: v.slug,
      titre: v.titre,
      ville: v.ville,
      dateVente: v.dateVente,
      miseAPrix: v.miseAPrix,
      prixAdjudication: v.prixAdjudication!,
    });
  }

  return (
    <>
      <HeroRecherche />

      <Presentation />

      <SelectionSemaine aVenir={selection} adjugees={adjugeesSemaine} />

      <Parcours />

      <DepartementsParRegion ventesParDepartement={ventesParDepartement} resultatsParDepartement={resultatsParDepartement} />

      {/* Blog */}
      <section className="py-20">
        <div className="container-site">
          <div className="mb-10 flex flex-col items-center gap-6 text-center lg:flex-row lg:items-end lg:justify-between lg:text-left">
            <div className="max-w-2xl">
              <p className="mb-2 font-display text-sm font-semibold tracking-widest text-brand uppercase">
                Le blog
              </p>
              <h2 className="section-title">Actualités, conseils et guides pratiques</h2>
              <p className="mt-3 text-muted">Tout comprendre des ventes aux enchères immobilières.</p>
            </div>
            <Link href="/blog" className="btn-outline shrink-0 rounded-full bg-white">
              Voir tous les articles
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {articles.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </div>
      </section>

      <Newsletter />
    </>
  );
}
