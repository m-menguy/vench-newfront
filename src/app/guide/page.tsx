import Link from "next/link";

import { ArticleCard } from "@/components/ArticleCard";
import { GlossaireRecherche, type TermeCourt } from "@/components/guide/GlossaireRecherche";
import { SousNavigation } from "@/components/guide/SousNavigation";
import { JsonLd } from "@/components/JsonLd";
import { Icone, icones } from "@/components/vente/Icone";
import { faq, glossaire, guide } from "@/data/editorial";
import { construireMetadata, filAriane, urlAbsolue } from "@/lib/seo";
import { getArticles } from "@/lib/ventes";

export const metadata = construireMetadata({
  titre: "Comprendre les ventes aux enchères immobilières judiciaires",
  description:
    "Acheter aux enchères immobilières judiciaires, étape par étape : repérer une vente, visiter, calculer son budget, mandater un avocat, l'audience et l'après-adjudication. FAQ, glossaire et articles.",
  chemin: "/guide",
});

const sections = [
  { id: "guide", label: "Le guide" },
  { id: "questions", label: "Questions fréquentes" },
  { id: "glossaire", label: "Glossaire" },
  { id: "articles", label: "Articles" },
];

const etapes = [
  {
    titre: "Repérer une vente",
    texte:
      "Chaque vente est annoncée dans un journal d'annonces légales, un à deux mois avant l'audience. Vench les rassemble toutes, avec la mise à prix, la date d'audience, le tribunal et le journal qui l'a publiée.",
    repere: "Publiée 1 à 2 mois avant",
    lien: { href: "/ventes", label: "Les ventes à venir" },
  },
  {
    titre: "Se renseigner et visiter",
    texte:
      "Le cahier des conditions de vente fixe les règles de la vente : il se consulte au greffe du tribunal ou chez l'avocat poursuivant. Le procès-verbal descriptif détaille le bien. Une seule visite est organisée par un commissaire de justice : notez-la.",
    repere: "Une seule visite",
    lien: {
      href: "/guide/consulter-cahier-conditions-de-vente-encheres-immobilieres",
      label: "Lire le cahier des conditions",
    },
  },
  {
    titre: "Calculer son budget",
    texte:
      "Au prix d'adjudication s'ajoutent les droits de mutation, les émoluments de l'avocat poursuivant et les frais préalables de la procédure. Il n'y a pas de condition suspensive de prêt : le financement doit être prêt avant l'audience.",
    repere: "Pas de condition de prêt",
    lien: { href: "/guide/frais-ventes-encheres-immobilieres", label: "Les frais en détail" },
  },
  {
    titre: "Mandater un avocat et consigner",
    texte:
      "Seul un avocat inscrit au barreau du tribunal peut porter vos enchères. Remettez-lui un chèque de banque ou une caution bancaire de 10 % de la mise à prix : il vous est rendu si vous n'emportez pas la vente.",
    repere: "10 % de la mise à prix, 3 000 € minimum",
    lien: { href: "/guide/choisir-avocat-specialise-ventes-encheres-immobilieres", label: "Choisir son avocat" },
  },
  {
    titre: "L'audience",
    texte:
      "Le juge de l'exécution ouvre les enchères à partir de la mise à prix. Les avocats enchérissent pour leurs clients ; la vente est adjugée quand 90 secondes s'écoulent sans nouvelle enchère. L'audience est publique.",
    repere: "90 secondes sans nouvelle enchère",
    lien: { href: "/calendrier", label: "Le calendrier des audiences" },
  },
  {
    titre: "Après l'adjudication",
    texte:
      "Pendant 10 jours, toute personne peut surenchérir d'au moins 10 % : le bien est alors remis en vente. Sinon, le prix est à payer dans les 2 mois ; le jugement d'adjudication, publié au service de la publicité foncière, vaut titre de propriété.",
    repere: "10 jours de surenchère, 2 mois pour payer",
    lien: { href: "/resultats", label: "Les résultats des ventes" },
  },
];

const termesEssentiels = [
  "adjudication",
  "avocat",
  "audience-des-criees",
  "cahier-des-conditions-de-vente",
  "carence-d-enchere",
  "consignation",
  "enchere",
  "fol-encherisseur",
  "frais",
  "licitation",
  "mise-a-prix",
  "huissier-de-justice",
  "saisie-vente",
  "hypotheque",
  "visites",
];

/** Définition en texte brut, raccourcie (la version complète reste sur /glossaire). */
const resume = (html: string) => {
  const texte = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#039;|&rsquo;/g, "’")
    .replace(/\s+/g, " ")
    .trim();
  return texte.length > 220 ? `${texte.slice(0, 217).replace(/\s+\S*$/, "")}…` : texte;
};

export default async function GuidePage() {
  const articles = (await getArticles({ categorie: "Guide des ventes aux enchères immobilières", limite: 6 })) ?? [];
  const tous: TermeCourt[] = glossaire.map((t) => ({
    terme: t.terme,
    slug: t.slug,
    definition: resume(t.definitionHtml),
  }));
  const essentiels = termesEssentiels.map((s) => tous.find((t) => t.slug === s)).filter((t): t is TermeCourt => !!t);
  const questions = faq.questions.slice(0, 8);

  return (
    <div className="bg-[#faf8f6]">
      <JsonLd donnees={filAriane([{ label: "Comprendre les enchères" }])} />
      <JsonLd
        donnees={{
          "@context": "https://schema.org",
          "@type": "HowTo",
          name: "Acheter un bien aux enchères immobilières judiciaires",
          url: urlAbsolue("/guide"),
          step: etapes.map((e, i) => ({ "@type": "HowToStep", position: i + 1, name: e.titre, text: e.texte })),
        }}
      />

      <div className="container-site pt-8 pb-16">
        <nav aria-label="Fil d'Ariane" className="text-xs text-muted">
          <ol className="flex flex-wrap gap-1">
            <li>
              <Link href="/" className="hover:text-brand">
                Accueil
              </Link>
            </li>
            <li className="text-ink before:mr-1 before:text-muted before:content-['›']">Comprendre les enchères</li>
          </ol>
        </nav>
        <h1 className="mt-3 max-w-3xl font-display text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
          Comprendre les ventes aux enchères immobilières judiciaires
        </h1>
        <p className="mt-3 max-w-3xl text-muted">
          Six étapes, de l&apos;annonce au titre de propriété. Les ventes judiciaires sont ouvertes à tous, particuliers
          comme professionnels : il suffit d&apos;être représenté par un avocat le jour de l&apos;audience.
        </p>

        <SousNavigation sections={sections} />

        {/* Le guide */}
        <section id="guide" aria-label="Le guide, étape par étape" className="mt-6 scroll-mt-32">
          <div className="grid gap-8 lg:grid-cols-[1fr_18rem]">
            <ol className="relative">
              {etapes.map((e, i) => (
                <li key={e.titre} id={`etape-${i + 1}`} className="relative scroll-mt-32 pb-5 pl-12 last:pb-0">
                  {/* Frise : pastille numérotée reliée à la suivante */}
                  {i < etapes.length - 1 && (
                    <span aria-hidden className="absolute top-9 bottom-0 left-[15px] w-0.5 bg-brand/25" />
                  )}
                  <span
                    aria-hidden
                    className="absolute top-4 left-0 grid size-8 place-items-center rounded-full bg-brand text-sm font-bold text-white"
                  >
                    {i + 1}
                  </span>
                  <article className="rounded-2xl border border-line/70 bg-white p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                      <h2 className="text-lg font-bold">
                        <span className="sr-only">Étape {i + 1} : </span>
                        {e.titre}
                      </h2>
                      <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-dark">
                        {e.repere}
                      </span>
                    </div>
                    <p className="mt-2 leading-relaxed text-ink/80">{e.texte}</p>
                    <Link
                      href={e.lien.href}
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-dark hover:text-brand"
                    >
                      {e.lien.label}
                      <Icone d={icones.fleche} className="size-3.5" />
                    </Link>
                  </article>
                </li>
              ))}
            </ol>

            <aside className="space-y-4 lg:sticky lg:top-32 lg:self-start">
              <div className="rounded-2xl bg-brand-soft p-5">
                <h2 className="font-bold">Prêt à enchérir ?</h2>
                <p className="mt-1.5 text-sm text-ink/70">
                  Les ventes à venir près de chez vous, avec les dates de visite et d&apos;audience.
                </p>
                <Link href="/ventes" className="btn-primary mt-4 w-full">
                  Voir les ventes
                </Link>
              </div>
              <div className="rounded-2xl border border-line/70 bg-white p-5">
                <h2 className="font-bold">Besoin d&apos;un avocat ?</h2>
                <p className="mt-1.5 text-sm text-muted">
                  L&apos;avocat doit être inscrit au barreau du tribunal où a lieu la vente.
                </p>
                <Link
                  href="/blog/avocat-ventes-encheres-immobilieres-judiciaires"
                  className="mt-4 flex h-10 items-center justify-center rounded-md border border-ink/25 text-sm font-semibold hover:border-brand hover:text-brand"
                >
                  Trouver un avocat
                </Link>
              </div>
              <div className="rounded-2xl border border-line/70 bg-white p-5">
                <h2 className="font-bold">Aller plus loin</h2>
                <ul className="mt-2 space-y-2 text-sm">
                  {[guide.pilier, ...guide.sommaire].map((c) => (
                    <li key={c.slug}>
                      <Link href={`/guide/${c.slug}`} className="flex gap-2 text-ink/80 hover:text-brand">
                        <span aria-hidden className="text-brand">
                          ›
                        </span>
                        <span className="first-letter:uppercase">{c.libelle.replace(/^Ventes aux enchères immobilières : /, "")}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </section>

        {/* Questions fréquentes */}
        <section id="questions" aria-labelledby="questions-titre" className="mt-16 scroll-mt-32">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="questions-titre" className="section-title">
              Questions fréquentes
            </h2>
            <Link href="/faq" className="text-sm font-semibold text-brand-dark hover:text-brand">
              Les {faq.questions.length} questions →
            </Link>
          </div>
          <div className="mt-5 divide-y divide-line/70 rounded-2xl border border-line/70 bg-white">
            {questions.map((q) => (
              <details key={q.question} className="group px-5 sm:px-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold hover:text-brand [&::-webkit-details-marker]:hidden">
                  {q.question}
                  <span
                    aria-hidden
                    className="grid size-7 shrink-0 place-items-center rounded-full border border-line text-brand transition-transform group-open:rotate-45"
                  >
                    <Icone d={<path d="M12 5v14M5 12h14" />} className="size-3.5" />
                  </span>
                </summary>
                <div className="prose-article pb-5 text-[15px]" dangerouslySetInnerHTML={{ __html: q.reponseHtml }} />
              </details>
            ))}
          </div>
        </section>

        {/* Glossaire */}
        <section id="glossaire" aria-labelledby="glossaire-titre" className="mt-16 scroll-mt-32">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <h2 id="glossaire-titre" className="section-title">
              Glossaire
            </h2>
            <Link href="/glossaire" className="text-sm font-semibold text-brand-dark hover:text-brand">
              Le glossaire complet →
            </Link>
          </div>
          <GlossaireRecherche essentiels={essentiels} tous={tous} />
        </section>

        {/* Articles */}
        {articles.length > 0 && (
          <section id="articles" aria-labelledby="articles-titre" className="mt-16 scroll-mt-32">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <h2 id="articles-titre" className="section-title">
                Articles
              </h2>
              <Link href="/blog" className="text-sm font-semibold text-brand-dark hover:text-brand">
                Tous les articles →
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((a) => (
                <ArticleCard key={a.slug} article={a} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
