import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { JoursRestants } from "@/components/JoursRestants";
import { Newsletter } from "@/components/Newsletter";
import { PageHeading } from "@/components/PageHeading";
import { titreComplet, VenteImage } from "@/components/VenteCard";
import { JsonLd } from "@/components/JsonLd";
import { dateHeureParis, formatDate, formatDateLongue, formatPrix, formatSurface } from "@/lib/format";
import { construireMetadata, resumer, urlAbsolue } from "@/lib/seo";
import type { Vente } from "@/lib/types";
import { getAllVenteSlugs, getDepartement, getTribunal, getVente } from "@/lib/ventes";

export async function generateStaticParams() {
  return (await getAllVenteSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/ventes/[slug]">): Promise<Metadata> {
  const vente = await getVente((await params).slug);
  if (!vente) return {};
  const tribunal = getTribunal(vente.tribunalCode);
  const adjugee = vente.prixAdjudication !== undefined;
  return construireMetadata({
    titre: `${adjugee ? "Vente adjugée" : "Vente aux enchères"} : ${titreComplet(vente)}`,
    description: resumer(
      `${vente.type}${vente.surface ? ` de ${formatSurface(vente.surface)}` : ""} à ${vente.ville} (${vente.codePostal}), ` +
        (adjugee
          ? `adjugé ${formatPrix(vente.prixAdjudication!)} le ${formatDate(vente.dateVente)}`
          : `mise à prix ${formatPrix(vente.miseAPrix)}, audience le ${formatDate(vente.dateVente)} à ${vente.heureVente}`) +
        `${tribunal ? ` au tribunal judiciaire de ${tribunal.nom}` : ""}. ${vente.description}`,
    ),
    chemin: `/ventes/${vente.slug}`,
    image: vente.image,
  });
}

/** Audience d'adjudication décrite comme un événement (schema.org Event) au tribunal. */
function donneesStructurees(vente: Vente) {
  const tribunal = getTribunal(vente.tribunalCode);
  const nom = tribunal ? `Tribunal judiciaire de ${tribunal.nom}` : "Tribunal judiciaire";
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: `Vente aux enchères : ${titreComplet(vente)}`,
    description: vente.reserveeAbonnes ? `${vente.type} à ${vente.ville}` : vente.description,
    startDate: dateHeureParis(vente.dateVente, vente.heureVente),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: { "@type": "Place", name: nom, address: { "@type": "PostalAddress", addressLocality: tribunal?.nom, addressCountry: "FR" } },
    ...(vente.image && { image: [urlAbsolue(vente.image)] }),
    organizer: { "@type": "Organization", name: vente.avocat.nom, ...(vente.avocat.siteWeb && { url: vente.avocat.siteWeb }) },
    offers: {
      "@type": "Offer",
      name: "Mise à prix",
      price: vente.miseAPrix,
      priceCurrency: "EUR",
      url: urlAbsolue(`/ventes/${vente.slug}`),
      validFrom: vente.datePublication,
      availability: vente.prixAdjudication !== undefined ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
    },
    about: {
      "@type": "Place",
      name: `${vente.type} à ${vente.ville}`,
      address: { "@type": "PostalAddress", addressLocality: vente.ville, postalCode: vente.codePostal, addressCountry: "FR" },
      ...(vente.surface && { floorSize: { "@type": "QuantitativeValue", value: vente.surface, unitCode: "MTK" } }),
    },
  };
}

export default async function VentePage({ params }: PageProps<"/ventes/[slug]">) {
  const vente = await getVente((await params).slug);
  if (!vente) notFound();

  const tribunal = getTribunal(vente.tribunalCode);
  const departement = getDepartement(vente.departementCode);

  return (
    <>
      <JsonLd donnees={donneesStructurees(vente)} />
      <PageHeading
        titre={titreComplet(vente)}
        image="/img/entete-vente.jpg"
        miettes={[{ href: "/ventes", label: "Ventes" }, { label: `Vente référence : ${vente.id}` }]}
      />

      <div className="container-site grid gap-8 py-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-8">
          <div className="overflow-hidden rounded-lg">
            <VenteImage vente={vente} />
          </div>

          <ul className="flex flex-wrap gap-2 text-sm">
            <Tag>{vente.type}</Tag>
            {vente.surface && <Tag>{formatSurface(vente.surface)}</Tag>}
            <Tag>
              {vente.codePostal} {vente.ville}
            </Tag>
            {departement && (
              <Tag>
                <Link href={`/departements/${departement.slug}`} className="hover:text-brand">
                  {departement.code} - {departement.nom}
                </Link>
              </Tag>
            )}
          </ul>

          <Bloc titre="Description">
            {vente.reserveeAbonnes ? (
              <p className="text-muted italic">
                Vous devez être abonné pour consulter le descriptif de cette vente.{" "}
                <Link href="/abonnement" className="font-semibold text-brand not-italic">
                  S&apos;abonner
                </Link>
              </p>
            ) : (
              <p className="leading-relaxed">{vente.description}</p>
            )}
            <p className="mt-3 text-sm">
              <strong>Occupation :</strong> {vente.occupation}
            </p>
          </Bloc>

          <Bloc titre="Documents">
            <ul className="space-y-2">
              {vente.documents.map((d) => (
                <li key={d.libelle}>
                  <a href={d.url} className="inline-flex items-center gap-2 text-brand hover:underline">
                    <span aria-hidden>📄</span> {d.libelle}
                  </a>
                </li>
              ))}
            </ul>
          </Bloc>

          <Bloc titre="Pour plus d'informations">
            <p className="text-sm leading-relaxed text-muted">
              Consulter le cahier des conditions de vente, s’adresser au Greffe du Juge de l&apos;Exécution du
              Tribunal Judiciaire {tribunal ? `de ${tribunal.nom}` : ""} ou au cabinet de(s) avocat(s).
            </p>
          </Bloc>

          <Bloc titre="Avocat poursuivant">
            <p className="font-semibold">{vente.avocat.nom}</p>
            <p className="text-sm text-muted">{vente.avocat.adresse}</p>
            {vente.avocat.email && (
              <a href={`mailto:${vente.avocat.email}`} className="block text-sm text-brand hover:underline">
                {vente.avocat.email}
              </a>
            )}
            {vente.avocat.siteWeb && (
              <a href={vente.avocat.siteWeb} target="_blank" rel="noopener" className="block text-sm text-brand hover:underline">
                {vente.avocat.siteWeb}
              </a>
            )}
          </Bloc>

          <p className="text-xs text-muted">
            Publication : {formatDate(vente.datePublication)}. Les photos sont indicatives et non contractuelles. Elles
            ne sauraient engager la responsabilité du poursuivant, ni celle de son conseil et ni celle du site
            publicateur.
          </p>
        </div>

        {/* Encart latéral */}
        <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-lg border border-line p-5">
            <p className="text-xs font-semibold text-muted uppercase">{vente.nature}</p>
            <p className="mt-1 font-bold">Tribunal judiciaire {tribunal ? `de ${tribunal.nom}` : ""}</p>

            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs font-semibold text-muted uppercase">Date de l&apos;audience</dt>
                <dd className="flex items-center gap-2 font-bold">
                  <span className="first-letter:uppercase">{formatDateLongue(vente.dateVente)}</span> à {vente.heureVente}
                  <JoursRestants date={vente.dateVente} />
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-muted uppercase">Date(s) de visite</dt>
                {vente.visites.length ? (
                  vente.visites.map((v) => (
                    <dd key={v.date} className="font-bold">
                      {formatDate(v.date)} entre {v.debut} et {v.fin}
                    </dd>
                  ))
                ) : (
                  <dd>Aucune visite renseignée</dd>
                )}
              </div>
            </dl>

            <div className="mt-5 rounded-md bg-brand-soft p-4 text-center">
              <p className="text-sm text-muted">Mise à prix</p>
              <p className="text-2xl font-bold text-brand">{formatPrix(vente.miseAPrix)}</p>
              {vente.prixAdjudication !== undefined && (
                <p className="mt-2 text-sm">
                  Adjugé : <strong>{formatPrix(vente.prixAdjudication)}</strong>
                </p>
              )}
            </div>

            <div className="mt-4 grid gap-2">
              <Link href="/guide" className="btn-outline">
                Calculer les frais
              </Link>
              <Link href="/contact" className="btn-primary">
                Demande d&apos;informations
              </Link>
            </div>
          </div>
          <Link href="/contact" className="block text-center text-xs text-muted underline">
            Signaler une erreur
          </Link>
        </aside>
      </div>

      <Newsletter />
    </>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return <li className="rounded-full bg-surface px-3 py-1 font-semibold">{children}</li>;
}

function Bloc({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 border-b border-line pb-2 text-lg font-bold">{titre}</h2>
      {children}
    </section>
  );
}
