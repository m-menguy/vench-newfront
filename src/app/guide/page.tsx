import Link from "next/link";

import { JsonLd } from "@/components/JsonLd";
import { PageHeading } from "@/components/PageHeading";
import { guide, ordreGuide } from "@/data/editorial";
import { construireMetadata, urlAbsolue } from "@/lib/seo";

export const metadata = construireMetadata({
  titre: "Guide des ventes aux enchères immobilières",
  description:
    "Le guide complet pour acheter un bien aux enchères immobilières : définition, déroulement, frais, avocat, financement, visites, pièges à éviter. Explications pas à pas.",
  chemin: "/guide",
});

export default function GuidePage() {
  const donneesStructurees = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Guide des ventes aux enchères immobilières",
    itemListElement: ordreGuide.map((e, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: e.libelle,
      url: urlAbsolue(`/guide/${e.slug}`),
    })),
  };

  return (
    <>
      <JsonLd donnees={donneesStructurees} />
      <PageHeading
        titre="Guide des ventes aux enchères immobilières"
        sousTitre="Tout comprendre pour acheter un bien aux enchères, étape par étape"
        miettes={[{ label: "Guide" }]}
      />

      <div className="container-site max-w-5xl py-12">
        <Link
          href={`/guide/${guide.pilier.slug}`}
          className="group mb-12 flex flex-col gap-4 rounded-3xl bg-ink p-8 text-white transition-transform hover:-translate-y-1 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="font-display text-xs font-semibold tracking-widest text-brand uppercase">Pour commencer</p>
            <h2 className="mt-2 font-display text-2xl font-bold">{guide.pilier.libelle}</h2>
          </div>
          <span className="btn-primary shrink-0 rounded-full">Lire le guide →</span>
        </Link>

        <ol className="grid gap-6 lg:grid-cols-3">
          {guide.sommaire.map((c, i) => (
            <li key={c.slug} className="reveal flex flex-col rounded-2xl border border-line/70 bg-white p-6 shadow-[0_8px_24px_-16px_rgb(0_0_0/0.2)]" style={{ "--reveal-index": i } as React.CSSProperties}>
              <p className="font-display text-xs font-semibold tracking-widest text-brand uppercase">Chapitre {i + 1}</p>
              <h2 className="mt-2 mb-4 font-display text-lg leading-snug font-bold">
                <Link href={`/guide/${c.slug}`} className="hover:text-brand">
                  {c.libelle}
                </Link>
              </h2>
              <ul className="space-y-2 text-sm">
                {c.pages.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/guide/${p.slug}`} className="flex gap-2 text-muted transition-colors hover:text-brand">
                      <span aria-hidden className="text-brand">›</span>
                      {p.libelle}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
