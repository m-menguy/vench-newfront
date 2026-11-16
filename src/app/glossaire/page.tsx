import { JsonLd } from "@/components/JsonLd";
import { PageHeading } from "@/components/PageHeading";
import { glossaire } from "@/data/editorial";
import { construireMetadata, texteBrut, urlAbsolue } from "@/lib/seo";

export const metadata = construireMetadata({
  titre: "Glossaire de la vente aux enchères immobilière",
  description: `Adjudication, mise à prix, surenchère, licitation… ${glossaire.length} définitions pour comprendre le vocabulaire des ventes aux enchères immobilières judiciaires.`,
  chemin: "/glossaire",
});

const lettreDe = (terme: string) =>
  terme
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .charAt(0)
    .toUpperCase();

export default function GlossairePage() {
  const parLettre = new Map<string, typeof glossaire>();
  for (const t of glossaire) parLettre.set(lettreDe(t.terme), [...(parLettre.get(lettreDe(t.terme)) ?? []), t]);
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

  const donneesStructurees = {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    "@id": urlAbsolue("/glossaire"),
    name: "Glossaire de la vente aux enchères immobilière",
    inLanguage: "fr-FR",
    hasDefinedTerm: glossaire.map((t) => ({
      "@type": "DefinedTerm",
      "@id": urlAbsolue(`/glossaire#${t.slug}`),
      name: t.terme,
      description: texteBrut(t.definitionHtml),
      inDefinedTermSet: urlAbsolue("/glossaire"),
    })),
  };

  return (
    <>
      <JsonLd donnees={donneesStructurees} />
      <PageHeading
        titre="Glossaire de la vente aux enchères"
        sousTitre={`${glossaire.length} définitions pour comprendre le vocabulaire des ventes judiciaires`}
        miettes={[{ label: "Glossaire" }]}
      />

      {/* Index alphabétique (collant) */}
      <nav aria-label="Index alphabétique" className="sticky top-16 z-20 border-b border-line/70 bg-white/95 backdrop-blur">
        <ul className="container-site flex gap-1 overflow-x-auto py-3 [scrollbar-width:none] lg:flex-wrap lg:justify-center">
          {alphabet.map((l) => (
            <li key={l}>
              {parLettre.has(l) ? (
                <a
                  href={`#lettre-${l}`}
                  className="flex size-8 items-center justify-center rounded-lg font-display text-sm font-semibold transition-colors hover:bg-brand hover:text-white"
                >
                  {l}
                </a>
              ) : (
                <span className="flex size-8 items-center justify-center font-display text-sm text-line">{l}</span>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <div className="container-site max-w-4xl py-12">
        {[...parLettre].map(([lettre, termes]) => (
          <section key={lettre} id={`lettre-${lettre}`} className="mb-12 scroll-mt-44">
            <h2 className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-brand font-display text-2xl font-bold text-white">
              {lettre}
            </h2>
            <dl className="divide-y divide-line/70">
              {termes.map((t) => (
                <div key={t.slug} id={t.slug} className="scroll-mt-44 py-5">
                  <dt className="font-display text-lg font-bold">{t.terme}</dt>
                  <dd className="prose-article mt-2 text-[15px]" dangerouslySetInnerHTML={{ __html: t.definitionHtml }} />
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </>
  );
}
