import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { GrilleVentes } from "@/components/GrilleVentes";
import { JsonLd } from "@/components/JsonLd";
import { PageHeading } from "@/components/PageHeading";
import { titreComplet } from "@/components/VenteCard";
import { departements, departementsParRegion } from "@/data/referentiel";
import { formatDate, formatPrix } from "@/lib/format";
import { construireMetadata, urlAbsolue } from "@/lib/seo";
import { getDepartementBySlug, getVentesAdjugees, getVentesAVenir } from "@/lib/ventes";

export function generateStaticParams() {
  return departements.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/departements/[slug]">): Promise<Metadata> {
  const d = getDepartementBySlug((await params).slug);
  if (!d) return {};
  const n = (await getVentesAVenir({ departement: d.code })).length;
  return construireMetadata({
    titre: `Ventes aux enchères immobilières ${d.nom} (${d.code})`,
    description:
      `${n > 0 ? `${n} vente${n > 1 ? "s" : ""} aux enchères à venir` : "Ventes aux enchères immobilières"} en ${d.nom} (${d.code}) : ` +
      `appartements, maisons, locaux. Mises à prix, audiences et résultats d'adjudication.`,
    chemin: `/departements/${d.slug}`,
  });
}

export default async function DepartementPage({ params }: PageProps<"/departements/[slug]">) {
  const departement = getDepartementBySlug((await params).slug);
  if (!departement) notFound();

  const [ventes, resultats] = await Promise.all([
    getVentesAVenir({ departement: departement.code }),
    getVentesAdjugees({ departement: departement.code }),
  ]);
  const region = departementsParRegion.find((g) => g.departements.some((d) => d.code === departement.code));
  const voisins = region?.departements.filter((d) => d.code !== departement.code) ?? [];
  const prixMin = ventes.length ? Math.min(...ventes.map((v) => v.miseAPrix)) : undefined;

  const donneesStructurees = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Ventes aux enchères immobilières ${departement.nom} (${departement.code})`,
    url: urlAbsolue(`/departements/${departement.slug}`),
    inLanguage: "fr-FR",
    about: { "@type": "AdministrativeArea", name: departement.nom, containedInPlace: region?.region },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: ventes.length,
      itemListElement: ventes.map((v, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: titreComplet(v),
        url: urlAbsolue(`/ventes/${v.slug}`),
      })),
    },
  };

  return (
    <>
      <JsonLd donnees={donneesStructurees} />
      <PageHeading
        titre={`Ventes aux enchères immobilières ${departement.nom} (${departement.code})`}
        miettes={[{ href: "/ventes", label: "Ventes" }, { label: `${departement.nom} (${departement.code})` }]}
      />

      <div className="container-site py-10">
        {/* Introduction factuelle (utile aux moteurs et aux assistants IA) */}
        <p className="mb-8 max-w-3xl text-lg text-muted">
          {ventes.length > 0 ? (
            <>
              <strong className="text-ink">
                {ventes.length} vente{ventes.length > 1 ? "s" : ""} aux enchères immobilière{ventes.length > 1 ? "s" : ""}
              </strong>{" "}
              {ventes.length > 1 ? "sont programmées" : "est programmée"} dans le département {departement.nom} (
              {departement.code}){prixMin !== undefined && <>, avec des mises à prix à partir de {formatPrix(prixMin)}</>}.
            </>
          ) : (
            <>Aucune vente aux enchères immobilière n&apos;est programmée pour le moment dans le département {departement.nom} ({departement.code}).</>
          )}{" "}
          Les ventes judiciaires ont lieu au tribunal judiciaire, par l&apos;intermédiaire d&apos;un avocat.{" "}
          <Link href="/guide" className="font-semibold text-brand hover:underline">
            Comment acheter aux enchères ?
          </Link>
        </p>

        <h2 className="mb-6 font-display text-xl font-bold">Ventes à venir</h2>
        <GrilleVentes ventes={ventes} />

        {resultats.length > 0 && (
          <section className="mt-14" aria-labelledby="resultats">
            <div className="mb-6 flex items-center justify-between gap-4">
              <h2 id="resultats" className="font-display text-xl font-bold">
                Derniers résultats d&apos;adjudication
              </h2>
              <Link href={`/resultats?departement=${departement.code}`} className="text-sm font-semibold text-brand hover:underline">
                Tous les résultats →
              </Link>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-line/70">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface text-xs uppercase">
                  <tr>
                    <th className="p-3">Date</th>
                    <th className="p-3">Bien</th>
                    <th className="p-3 text-right">Mise à prix</th>
                    <th className="p-3 text-right">Adjudication</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {resultats.slice(0, 5).map((v) => (
                    <tr key={v.id}>
                      <td className="p-3 whitespace-nowrap">{formatDate(v.dateVente)}</td>
                      <td className="p-3">
                        <Link href={`/ventes/${v.slug}`} className="font-semibold hover:text-brand">
                          {titreComplet(v)}
                        </Link>
                      </td>
                      <td className="p-3 text-right whitespace-nowrap">{formatPrix(v.miseAPrix)}</td>
                      <td className="p-3 text-right font-bold whitespace-nowrap text-brand">{formatPrix(v.prixAdjudication!)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {voisins.length > 0 && (
          <nav aria-labelledby="voisins" className="mt-14 rounded-2xl bg-surface p-6">
            <h2 id="voisins" className="mb-4 font-display text-lg font-bold">
              Ventes aux enchères dans les autres départements de la région {region?.region}
            </h2>
            <ul className="flex flex-wrap gap-2">
              {voisins.map((d) => (
                <li key={d.code}>
                  <Link
                    href={`/departements/${d.slug}`}
                    className="inline-block rounded-full bg-white px-3 py-1.5 text-sm transition-colors hover:bg-brand hover:text-white"
                  >
                    {d.nom} ({d.code})
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </>
  );
}
