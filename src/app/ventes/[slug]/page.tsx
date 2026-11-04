import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { JoursRestants } from "@/components/JoursRestants";
import { JsonLd } from "@/components/JsonLd";
import { titreComplet } from "@/components/VenteCard";
import { ActionsVente } from "@/components/vente/ActionsVente";
import { CalculFrais } from "@/components/vente/CalculFrais";
import { CarteSituation } from "@/components/vente/CarteSituation";
import { DebloquerVente } from "@/components/vente/DebloquerVente";
import { Icone, icones } from "@/components/vente/Icone";
import { ajouterHeures, lienAgenda } from "@/lib/agenda";
import { consignation, estimerFrais } from "@/lib/frais";
import {
  dateHeureParis,
  formatDate,
  formatDateCourte,
  formatDateLongue,
  formatPrix,
  formatSurface,
} from "@/lib/format";
import { construireMetadata, filAriane, resumer, urlAbsolue, type Miette } from "@/lib/seo";
import type { Vente } from "@/lib/types";
import { getActiviteTribunal, getAllVenteSlugs, getDepartement, getTribunal, getVente } from "@/lib/ventes";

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

/** Titres saisis en majuscules -> casse de phrase (« UN LOCAL COMMERCIAL » -> « Un local commercial »). */
function titreLisible(titre: string) {
  const t = /\b\p{Lu}{3,}\b/u.test(titre.replace(/M²/g, "m²")) ? titre.toLowerCase().replace(/ m²/g, " m²") : titre;
  return t.charAt(0).toUpperCase() + t.slice(1);
}

const carte = "rounded-2xl border border-line/70 bg-white p-5 shadow-[0_8px_24px_-18px_rgb(0_0_0/0.2)] sm:p-6";

export default async function VentePage({ params }: PageProps<"/ventes/[slug]">) {
  const vente = await getVente((await params).slug);
  if (!vente) notFound();

  const tribunal = getTribunal(vente.tribunalCode);
  const departement = getDepartement(vente.departementCode);
  const { aVenir, adjugees } = await getActiviteTribunal(vente.tribunalCode);
  const autresVentes = aVenir.filter((v) => v.id !== vente.id);

  const adjugee = vente.prixAdjudication !== undefined;
  const nomTribunal = tribunal ? `Tribunal judiciaire de ${tribunal.nom}` : "Tribunal judiciaire";
  const lieu = `${vente.ville} (${vente.codePostal})`;
  const lienTribunal = `/ventes?tribunal=${encodeURIComponent(vente.tribunalCode)}`;
  const montantConsignation = consignation(vente.miseAPrix);
  const frais = estimerFrais(vente.miseAPrix);

  const miettes: Miette[] = [
    { href: "/ventes", label: "Ventes" },
    ...(departement ? [{ href: `/departements/${departement.slug}`, label: `${departement.nom} (${departement.code})` }] : []),
    { label: `Référence ${vente.id}` },
  ];

  const lienAudience = adjugee
    ? undefined
    : lienAgenda({
        uid: `audience-${vente.id}`,
        titre: `Audience d'adjudication : ${titreLisible(vente.titre)} à ${vente.ville}`,
        date: vente.dateVente,
        debut: vente.heureVente,
        fin: ajouterHeures(vente.heureVente, 2),
        lieu: nomTribunal,
        description: `Mise à prix ${formatPrix(vente.miseAPrix)}. ${urlAbsolue(`/ventes/${vente.slug}`)}`,
      });

  const chiffres = [
    adjugee
      ? { libelle: "Adjugé à", valeur: formatPrix(vente.prixAdjudication!), note: `Mise à prix ${formatPrix(vente.miseAPrix)}`, accent: true }
      : { libelle: "Mise à prix", valeur: formatPrix(vente.miseAPrix), note: "Montant de départ des enchères", accent: true },
    { libelle: "Frais estimés", valeur: `≈ ${formatPrix(frais.total)}`, note: "Sur la mise à prix, hors frais préalables" },
    { libelle: "Consignation", valeur: formatPrix(montantConsignation), note: "Chèque de banque ou caution bancaire" },
    { libelle: "Audience", valeur: formatDate(vente.dateVente), note: `${formatDateCourte(vente.dateVente)} à ${vente.heureVente.replace(":", "h")}` },
    { libelle: "Occupation", valeur: vente.occupation, note: vente.occupation === "Libre" ? "Libre de toute occupation" : "Selon le cahier des conditions" },
  ];

  const etapes = [
    vente.visites[0]
      ? `Visiter le bien le ${formatDate(vente.visites[0].date)} à ${vente.visites[0].debut.replace(":", "h")}.`
      : "Se renseigner sur les modalités de visite auprès de l'avocat poursuivant.",
    "Lire le cahier des conditions de vente : il fixe les règles et les charges de la vente.",
    `Mandater un avocat inscrit au barreau du ${tribunal ? `TJ de ${tribunal.nom}` : "tribunal"} : lui seul peut porter vos enchères.`,
    `Lui remettre la consignation de ${formatPrix(montantConsignation)}, restituée si vous n'êtes pas adjudicataire.`,
  ];

  return (
    <>
      <JsonLd donnees={donneesStructurees(vente)} />
      <JsonLd donnees={filAriane(miettes)} />

      <div className="bg-[#faf8f6]">
        <div className="container-site pt-28 pb-16">
          {/* En-tête */}
          <nav aria-label="Fil d'Ariane" className="text-sm text-muted print:hidden">
            <ol className="flex flex-wrap gap-1">
              <li>
                <Link href="/" className="hover:text-brand">
                  Accueil
                </Link>
              </li>
              {miettes.map((m) => (
                <li key={m.label} className="before:mr-1 before:content-['/']">
                  {m.href ? (
                    <Link href={m.href} className="hover:text-brand">
                      {m.label}
                    </Link>
                  ) : (
                    <span className="text-ink/80">{m.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>

          <div className="mt-5 flex flex-wrap items-center gap-3 text-xs">
            <span
              className={`rounded-full px-2.5 py-1 font-display font-semibold ${adjugee ? "bg-ink text-white" : "bg-brand-soft text-brand"}`}
            >
              {adjugee ? "Vente adjugée" : "Vente à venir"}
            </span>
            <span className="text-muted">
              {vente.nature} · publiée le {formatDate(vente.datePublication)}
            </span>
          </div>

          <div className="mt-3 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <h1 className="text-3xl leading-tight font-bold sm:text-4xl">{titreLisible(vente.titre)}</h1>
              <p className="mt-2 text-muted">
                {vente.type}
                {vente.surface && ` de ${formatSurface(vente.surface)}`} à {lieu} · {nomTribunal} · Réf. {vente.id}
              </p>
            </div>
            <ActionsVente titre={titreComplet(vente)} lienAudience={lienAudience} />
          </div>

          {/* Photo */}
          <div className="relative mt-6 overflow-hidden rounded-2xl">
            {vente.image ? (
              // Photos transmises en petit format : affichées entières sur un fond flouté plutôt qu'agrandies.
              <div className="relative aspect-[4/3] bg-ink sm:aspect-[21/9]">
                <Image src={vente.image} alt="" fill sizes="10vw" className="scale-110 object-cover opacity-60 blur-2xl" />
                <Image
                  src={vente.image}
                  alt={`${vente.type} : ${vente.titre.toLowerCase()} à ${vente.ville}`}
                  fill
                  priority
                  sizes="(min-width: 640px) 600px, 100vw"
                  className="object-contain"
                />
              </div>
            ) : (
              <div className="flex aspect-[2/1] w-full flex-col items-center justify-center gap-3 bg-[repeating-linear-gradient(135deg,var(--color-surface)_0_12px,white_12px_24px)] p-6 text-center sm:aspect-[4/1]">
                <Image src="/img/logo.svg" alt="" width={160} height={34} className="opacity-25" />
                <p className="max-w-sm text-sm text-muted">
                  Aucune photo n&apos;a été transmise pour ce bien. Le procès-verbal descriptif détaille son état.
                </p>
              </div>
            )}
            {!adjugee && <JoursRestants date={vente.dateVente} className="absolute top-4 right-4 rounded-full! px-3! py-1!" />}
          </div>

          {/* Chiffres clés */}
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {chiffres.map((c) => (
              <div key={c.libelle} className="rounded-2xl border border-line/70 bg-white p-4 last:col-span-2 sm:last:col-span-1">
                <dt className="text-xs text-muted">{c.libelle}</dt>
                <dd className={`mt-1 font-display text-xl font-bold ${c.accent ? "text-brand" : ""}`}>{c.valeur}</dd>
                <dd className="mt-1 text-xs leading-snug text-muted">{c.note}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_340px]">
            <div className="min-w-0 space-y-10">
              {/* Le bien */}
              <Section titre="Le bien">
                {vente.reserveeAbonnes ? (
                  <p className="text-muted italic">
                    Le descriptif de cette vente est réservé aux abonnés.{" "}
                    <Link href="/abonnement" className="font-semibold text-brand not-italic">
                      S&apos;abonner
                    </Link>
                  </p>
                ) : (
                  <p className="leading-relaxed text-ink/90">{vente.description}</p>
                )}
                <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                  <div>
                    <dt className="inline font-semibold">Type : </dt>
                    <dd className="inline text-ink/80">{vente.type}</dd>
                  </div>
                  {vente.surface && (
                    <div>
                      <dt className="inline font-semibold">Surface : </dt>
                      <dd className="inline text-ink/80">{formatSurface(vente.surface)}</dd>
                    </div>
                  )}
                  <div>
                    <dt className="inline font-semibold">Occupation : </dt>
                    <dd className="inline text-ink/80">{vente.occupation}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold">Localisation : </dt>
                    <dd className="inline text-ink/80">
                      {lieu}
                      {departement && (
                        <>
                          ,{" "}
                          <Link href={`/departements/${departement.slug}`} className="underline hover:text-brand">
                            {departement.nom}
                          </Link>
                        </>
                      )}
                    </dd>
                  </div>
                </dl>
              </Section>

              {/* Visite */}
              <Section titre="Visite">
                <div className={carte}>
                  {vente.visites.length ? (
                    <ul className="space-y-3">
                      {vente.visites.map((v) => (
                        <li key={v.date} className="flex flex-wrap items-center justify-between gap-3">
                          <span className="flex items-center gap-2 font-semibold">
                            <Icone d={icones.horloge} className="text-brand" />
                            <span className="first-letter:uppercase">
                              {formatDateLongue(v.date)}, de {v.debut.replace(":", "h")} à {v.fin.replace(":", "h")}
                            </span>
                          </span>
                          <a
                            href={lienAgenda({
                              uid: `visite-${vente.id}-${v.date}`,
                              titre: `Visite : ${titreLisible(vente.titre)} à ${vente.ville}`,
                              date: v.date,
                              debut: v.debut,
                              fin: v.fin,
                              lieu,
                            })}
                            download="visite-vench.ics"
                            className="inline-flex items-center gap-1.5 text-sm text-brand hover:underline print:hidden"
                          >
                            <Icone d={icones.agenda} />
                            Ajouter à mon agenda
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-muted">Aucune date de visite n&apos;a encore été communiquée.</p>
                  )}
                  <p className="mt-4 border-t border-line/70 pt-4 text-sm text-muted">
                    Visite unique organisée par le commissaire de justice. Aucune autre visite n&apos;est possible : pour
                    toute question, contactez l&apos;avocat poursuivant.
                  </p>
                </div>
              </Section>

              {/* Documents */}
              <Section titre="Documents de la vente">
                <ul className="grid gap-2 sm:grid-cols-2">
                  {vente.documents.map((d) => (
                    <li key={d.libelle}>
                      <a
                        href={d.url}
                        className="flex items-center gap-3 rounded-xl border border-line/70 bg-white px-4 py-3 text-sm font-medium transition-colors hover:border-brand hover:text-brand"
                      >
                        <Icone d={icones.document} className="size-5 text-brand" />
                        {d.libelle.replace(/\.pdf$/i, "")}
                        <span className="ml-auto text-xs text-muted">PDF</span>
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-sm text-muted">
                  Le cahier des conditions de vente peut aussi être consulté au greffe du juge de l&apos;exécution du{" "}
                  {nomTribunal.replace("Tribunal", "tribunal")} ou au cabinet de l&apos;avocat poursuivant.
                </p>
              </Section>

              {/* Frais */}
              <Section titre="Calculer les frais d'adjudication">
                <div className={carte}>
                  <p className="mb-4 text-sm text-muted">
                    En plus du prix, l&apos;adjudicataire règle les droits d&apos;enregistrement et les émoluments de
                    l&apos;avocat poursuivant.{" "}
                    <Link href="/blog/frais-adjudiciation-ventes-aux-encheres" className="text-brand hover:underline">
                      Comprendre les frais
                    </Link>
                  </p>
                  <CalculFrais miseAPrix={vente.miseAPrix} />
                </div>
              </Section>

              {/* Avocat */}
              <Section titre="L'avocat qui conduit la vente">
                <div className={`${carte} flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between`}>
                  <div className="text-sm">
                    <p className="text-base font-semibold">{vente.avocat.nom}</p>
                    <p className="mt-1 text-muted">{vente.avocat.adresse}</p>
                    {vente.avocat.email && (
                      <a href={`mailto:${vente.avocat.email}`} className="mt-2 block text-brand hover:underline">
                        {vente.avocat.email}
                      </a>
                    )}
                    {vente.avocat.siteWeb && (
                      <a href={vente.avocat.siteWeb} target="_blank" rel="noopener" className="block text-brand hover:underline">
                        {vente.avocat.siteWeb.replace(/^https?:\/\/(www\.)?/, "")}
                      </a>
                    )}
                    <p className="mt-3 max-w-md text-xs text-muted">
                      L&apos;avocat poursuivant représente le créancier : il renseigne sur la vente mais ne peut pas
                      enchérir pour vous.
                    </p>
                  </div>
                  <div className="grid shrink-0 gap-2 print:hidden">
                    <Link href="/contact" className="btn-primary">
                      Demande d&apos;informations
                    </Link>
                    <Link href="/blog/avocat-ventes-encheres-immobilieres-judiciaires" className="btn-outline">
                      Trouver un avocat pour enchérir
                    </Link>
                  </div>
                </div>
              </Section>

              {/* Carte */}
              <Section titre={`Situation : ${lieu}`}>
                <CarteSituation lieu={`${vente.ville} ${vente.codePostal}, France`} />
                <p className="mt-2 text-xs text-muted">L&apos;adresse exacte figure dans le cahier des conditions de vente.</p>
              </Section>

              {/* Tribunal */}
              <Section titre="Le tribunal">
                <div className={carte}>
                  <p className="font-semibold">{nomTribunal}</p>
                  <p className="mt-1 text-sm text-muted">
                    Audience des criées du juge de l&apos;exécution, le {formatDateLongue(vente.dateVente)} à{" "}
                    {vente.heureVente.replace(":", "h")}. Les audiences sont publiques.
                  </p>
                  <dl className="mt-5 grid grid-cols-2 gap-3 text-center">
                    <div className="rounded-xl bg-surface/70 p-3">
                      <dt className="text-xs text-muted">Ventes à venir</dt>
                      <dd className="font-display text-2xl font-bold">{aVenir.length}</dd>
                    </div>
                    <div className="rounded-xl bg-surface/70 p-3">
                      <dt className="text-xs text-muted">Ventes adjugées</dt>
                      <dd className="font-display text-2xl font-bold">{adjugees.length}</dd>
                    </div>
                  </dl>
                  <Link
                    href={lienTribunal}
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
                  >
                    Toutes les ventes de ce tribunal
                    <Icone d={icones.fleche} />
                  </Link>
                </div>
              </Section>

              <p className="text-xs text-muted">
                Les photos sont indicatives et non contractuelles. Elles ne sauraient engager la responsabilité du
                poursuivant, ni celle de son conseil, ni celle du site publicateur.
              </p>
            </div>

            {/* Colonne latérale */}
            <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start print:hidden">
              <div className={carte}>
                <h2 className="text-lg font-bold">Pour enchérir sur cette vente</h2>
                <ol className="mt-4 space-y-3 text-sm">
                  {etapes.map((e, i) => (
                    <li key={e} className="flex gap-3">
                      <span className="font-display text-sm font-bold text-brand">{i + 1}</span>
                      <span className="text-ink/80">{e}</span>
                    </li>
                  ))}
                </ol>
                <Link href="/guide" className="btn-primary mt-5 w-full">
                  Le guide des enchères
                </Link>
              </div>

              {!adjugee && (
                <DebloquerVente
                  vente={{
                    id: String(vente.id),
                    titre: titreLisible(vente.titre),
                    lieu: vente.ville,
                    miseAPrix: formatPrix(vente.miseAPrix),
                    image: vente.image,
                  }}
                  departement={departement && { nom: departement.nom, code: departement.code }}
                  tribunal={tribunal?.nom}
                />
              )}

              <div className="rounded-2xl bg-brand-soft p-5">
                <p className="flex items-center gap-2 font-semibold">
                  <Icone d={icones.cloche} className="text-brand" />
                  Ne manquez pas les prochaines ventes
                </p>
                <p className="mt-2 text-sm text-ink/70">
                  Recevez une alerte dès qu&apos;un bien est mis en vente {tribunal ? `au TJ de ${tribunal.nom}` : "près de chez vous"}.
                </p>
                <Link href="/abonnement" className="mt-3 inline-block text-sm font-semibold text-brand hover:underline">
                  Créer une alerte
                </Link>
              </div>

              {autresVentes.length > 0 && (
                <div>
                  <h2 className="font-bold">Autres ventes au tribunal</h2>
                  <ul className="mt-2 divide-y divide-line/70">
                    {autresVentes.slice(0, 4).map((v) => (
                      <li key={v.id}>
                        <Link href={`/ventes/${v.slug}`} className="group flex justify-between gap-3 py-3 text-sm">
                          <span className="min-w-0">
                            <span className="block truncate font-semibold group-hover:text-brand">{titreLisible(v.titre)}</span>
                            <span className="text-xs text-muted">
                              {v.ville} · {formatDateCourte(v.dateVente)}
                            </span>
                          </span>
                          <span className="font-display font-bold whitespace-nowrap">{formatPrix(v.miseAPrix)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link href={lienTribunal} className="text-sm font-semibold text-brand hover:underline">
                    Voir les {aVenir.length} ventes à venir
                  </Link>
                </div>
              )}

              <Link href="/contact" className="block text-center text-xs text-muted underline">
                Signaler une erreur dans l&apos;annonce
              </Link>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}

function Section({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 text-xl font-bold">{titre}</h2>
      {children}
    </section>
  );
}
