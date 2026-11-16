import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { JsonLd } from "@/components/JsonLd";
import { CarteVenteCompacte } from "@/components/selection/CarteVenteCompacte";
import { Icone, icones } from "@/components/vente/Icone";
import { tribunaux, type Tribunal } from "@/data/referentiel";
import { formatDateLongue } from "@/lib/format";
import { construireMetadata, filAriane, urlAbsolue } from "@/lib/seo";
import { getResultats, getVentesAVenir } from "@/lib/ventes";

const getTribunalBySlug = (slug: string) => tribunaux.find((t) => t.slug === slug);
const nomComplet = (t: Tribunal) => `Tribunal judiciaire de ${t.nom}`;
const heure = (h: string) => h.replace(":", " h ").replace(/ h 00$/, " h");

export function generateStaticParams() {
  return tribunaux.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/tribunaux/[slug]">): Promise<Metadata> {
  const t = getTribunalBySlug((await params).slug);
  if (!t) return {};
  const n = (await getVentesAVenir({ tribunal: t.code })).length;
  return construireMetadata({
    titre: `${nomComplet(t)} : ventes aux enchères immobilières`,
    description: `${n > 0 ? `${n} vente${n > 1 ? "s" : ""} aux enchères à venir` : "Ventes aux enchères immobilières"} au ${nomComplet(t).replace(/^T/, "t")} : prochaines audiences, mises à prix, documents et résultats.`,
    chemin: `/tribunaux/${t.slug}`,
  });
}

export default function TribunalPage({ params }: PageProps<"/tribunaux/[slug]">) {
  const tribunal = params.then(({ slug }) => getTribunalBySlug(slug) ?? notFound());
  return (
    <div className="bg-[#faf8f6]">
      <Suspense fallback={<div className="container-site h-[70vh]" />}>
        <Fiche tribunal={tribunal} />
      </Suspense>
    </div>
  );
}

async function Fiche({ tribunal: promesse }: { tribunal: Promise<Tribunal> }) {
  const t = await promesse;
  const [aVenir, resultats] = await Promise.all([
    getVentesAVenir({ tribunal: t.code }),
    getResultats({ tribunal: t.code }),
  ]);
  // Audiences : une par date, avec le nombre de ventes et l'heure de la première
  const audiences = [...Map.groupBy(aVenir, (v) => v.dateVente)].map(([date, ventes]) => ({
    date,
    n: ventes.length,
    heure: ventes.map((v) => v.heureVente).sort()[0],
  }));
  const prochaine = audiences[0];
  const adjugees = resultats.filter((v) => v.prixAdjudication !== undefined).length;
  const lienVentes = `/ventes?tribunal=${encodeURIComponent(t.code)}`;
  const miettes = [{ label: "Tribunaux", href: "/tribunaux" }, { label: t.nom }];

  const chiffres = [
    { libelle: "Ventes à venir", valeur: String(aVenir.length) },
    {
      libelle: "Audiences programmées",
      valeur: String(audiences.length),
      note: audiences.length ? `Jusqu'au ${formatDateLongue(audiences.at(-1)!.date).replace(/^\S+ /, "")}` : undefined,
    },
    {
      libelle: "Prochaine audience",
      valeur: prochaine
        ? `${formatDateLongue(prochaine.date).replace(/ \d{4}$/, "")}, ${heure(prochaine.heure)}`
        : "Non programmée",
    },
  ];

  return (
    <>
      <JsonLd donnees={filAriane(miettes)} />
      <JsonLd
        donnees={{
          "@context": "https://schema.org",
          "@type": "Courthouse",
          name: nomComplet(t),
          url: urlAbsolue(`/tribunaux/${t.slug}`),
          address: { "@type": "PostalAddress", addressLocality: t.nom, addressCountry: "FR" },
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
            {miettes.map((m) => (
              <li key={m.label} className="before:mr-1 before:content-['›']">
                {m.href ? (
                  <Link href={m.href} className="hover:text-brand">
                    {m.label}
                  </Link>
                ) : (
                  <span className="text-ink">{m.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">{nomComplet(t)}</h1>
        <p className="mt-2 text-muted">
          Audiences d&apos;adjudication du juge de l&apos;exécution (saisies immobilières)
        </p>

        <dl className="mt-6 grid overflow-hidden rounded-2xl border border-line/70 bg-white sm:grid-cols-3">
          {chiffres.map((c) => (
            <div
              key={c.libelle}
              className="border-line/70 p-5 not-last:border-b sm:not-last:border-r sm:not-last:border-b-0"
            >
              <dt className="text-xs font-semibold">{c.libelle}</dt>
              <dd className="mt-1 font-display text-2xl font-bold first-letter:uppercase">{c.valeur}</dd>
              {c.note && <dd className="mt-0.5 text-xs text-muted">{c.note}</dd>}
            </div>
          ))}
        </dl>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_17rem]">
          <section className="min-w-0">
            <div className="mb-4 flex items-end justify-between gap-3">
              <h2 className="text-xl font-bold">Ventes à venir au tribunal</h2>
              {aVenir.length > 0 && (
                <Link href={lienVentes} className="text-sm font-semibold text-brand-dark hover:text-brand">
                  Les {aVenir.length} ventes →
                </Link>
              )}
            </div>
            {aVenir.length === 0 ? (
              <p className="rounded-xl border border-dashed border-line bg-white p-8 text-center text-sm text-muted">
                Aucune vente programmée pour le moment à ce tribunal.
              </p>
            ) : (
              <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {aVenir.slice(0, 6).map((v) => (
                  <li key={v.id}>
                    <CarteVenteCompacte vente={v} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <aside className="self-start rounded-2xl border border-line/70 bg-white p-5">
            <h2 className="font-bold">Prochaines audiences</h2>
            {audiences.length === 0 ? (
              <p className="mt-3 text-sm text-muted">Aucune audience programmée.</p>
            ) : (
              <ul className="mt-2 divide-y divide-line/60">
                {audiences.slice(0, 8).map((a) => (
                  <li key={a.date}>
                    <Link
                      href={`${lienVentes}&date=${a.date}`}
                      className="group flex items-baseline justify-between gap-3 py-2 text-sm"
                    >
                      <span className="first-letter:uppercase group-hover:text-brand">
                        {formatDateLongue(a.date).replace(/ \d{4}$/, "")}
                      </span>
                      <span className="shrink-0 text-xs font-semibold text-brand-dark">
                        {a.n} vente{a.n > 1 ? "s" : ""}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Link
              href="/calendrier"
              className="mt-3 inline-block text-xs font-semibold text-brand-dark hover:text-brand"
            >
              Le calendrier de tous les tribunaux →
            </Link>
          </aside>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <Encart icone={icones.document} titre="Consulter les documents">
            Le cahier des conditions de vente se consulte au greffe du juge de l&apos;exécution du tribunal, ou au
            cabinet de l&apos;avocat poursuivant. Les abonnés Vench le téléchargent depuis chaque fiche, dès que
            l&apos;avocat le transmet.
          </Encart>
          <Encart icone={icones.lieu} titre={`Enchérir à ${t.nom}`}>
            Les enchères sont portées par un avocat inscrit au barreau de {t.nom}, muni d&apos;une consignation (10 % de
            la mise à prix, 3 000 € minimum).{" "}
            <Link href="/guide" className="font-semibold text-brand-dark hover:text-brand">
              Le guide des enchères
            </Link>
          </Encart>
          <Encart icone={icones.fleche} titre="Les ventes passées de ce tribunal">
            {resultats.length > 0
              ? `${resultats.length} vente${resultats.length > 1 ? "s" : ""} jugée${resultats.length > 1 ? "s" : ""}, dont ${adjugees} adjugée${adjugees > 1 ? "s" : ""}. `
              : "Aucun résultat publié pour le moment. "}
            <Link
              href={`/resultats?tribunal=${encodeURIComponent(t.code)}`}
              className="font-semibold text-brand-dark hover:text-brand"
            >
              Voir les résultats
            </Link>
          </Encart>
        </div>
      </div>
    </>
  );
}

function Encart({ icone, titre, children }: { icone: React.ReactNode; titre: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line/70 bg-white p-5">
      <h2 className="flex items-center gap-2 font-bold">
        <Icone d={icone} className="text-brand" />
        {titre}
      </h2>
      <p className="mt-2 text-sm text-muted">{children}</p>
    </section>
  );
}
