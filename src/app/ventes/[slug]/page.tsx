import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Suspense } from "react";

import { couleurSurenchere } from "@/components/BadgeSurenchere";
import { JoursRestants } from "@/components/JoursRestants";
import { JsonLd } from "@/components/JsonLd";
import { titreComplet } from "@/components/VenteCard";
import { CarteVenteMini } from "@/components/selection/CarteVenteMini";
import { ActionsVente } from "@/components/vente/ActionsVente";
import { DebloquerVente } from "@/components/vente/DebloquerVente";
import { Icone, icones } from "@/components/vente/Icone";
import { OngletsCarte } from "@/components/vente/OngletsCarte";
import { SimulateurFrais } from "@/components/vente/SimulateurFrais";
import { BoutonsRappel } from "@/components/rappels/BoutonRappel";
import { cadenas, Floute, MentionReservee } from "@/components/vente/Reserve";
import { lienAgenda } from "@/lib/agenda";
import { getCabinet } from "@/lib/cabinet";
import { consignation } from "@/lib/frais";
import { coordonneesCommune } from "@/lib/geo";
import { dateHeureParis, formatDate, formatDateLongue, formatFourchetteM2, formatPrix, formatSurface, formatHeure } from "@/lib/format";
import { construireMetadata, filAriane, resumer, urlAbsolue, type Miette } from "@/lib/seo";
import { utilisateurConnecte } from "@/lib/session";
import { dansDepartement, deDepartement } from "@/lib/territoires";
import type { Vente } from "@/lib/types";
import {
  dateDuJour,
  etiquettesResultat,
  finSurenchere,
  getAllVenteSlugs,
  getDepartement,
  getEstimationM2,
  getTribunal,
  getVente,
  getVentesAVenir,
  joursSurenchere,
  statutResultat,
} from "@/lib/ventes";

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
          ? // Prix d'adjudication réservé à la formule Investisseur : jamais dans les balises meta
            `adjugé le ${formatDate(vente.dateVente)}`
          : `mise à prix ${formatPrix(vente.miseAPrix)}, audience le ${formatDate(vente.dateVente)} à ${vente.heureVente}`) +
        // Descriptif réservé aux abonnés : jamais dans les balises meta (lisibles dans le code source)
        `${tribunal ? ` au tribunal judiciaire de ${tribunal.nom}` : ""}.${vente.reserveeAbonnes ? "" : ` ${vente.description}`}`,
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
    location: {
      "@type": "Place",
      name: nom,
      address: { "@type": "PostalAddress", addressLocality: tribunal?.nom, addressCountry: "FR" },
    },
    ...(vente.image && { image: [urlAbsolue(vente.image)] }),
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
      address: {
        "@type": "PostalAddress",
        addressLocality: vente.ville,
        postalCode: vente.codePostal,
        addressCountry: "FR",
      },
      ...(vente.surface && { floorSize: { "@type": "QuantitativeValue", value: vente.surface, unitCode: "MTK" } }),
    },
  };
}

/** Titres saisis en majuscules -> casse de phrase (« UN LOCAL COMMERCIAL » -> « Un local commercial »). */
function titreLisible(titre: string) {
  const t = /\b\p{Lu}{3,}\b/u.test(titre.replace(/M²/g, "m²")) ? titre.toLowerCase().replace(/ m²/g, " m²") : titre;
  return t.charAt(0).toUpperCase() + t.slice(1);
}

const heure = formatHeure;
const carte = "rounded-2xl border border-line/70 bg-white p-5 sm:p-6";
const boutonVerrouille =
  "inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-md border border-line bg-surface/60 px-4 py-2.5 text-sm font-semibold text-ink/45";

export default function VentePage({ params }: PageProps<"/ventes/[slug]">) {
  return (
    <div className="bg-[#faf8f6]">
      {/* L'accès dépend de la session (cookie) : la fiche est rendue dans une zone de chargement */}
      <Suspense fallback={<div className="container-site h-[80vh] pt-10" />}>
        <Fiche slug={params.then((p) => p.slug)} />
      </Suspense>
    </div>
  );
}

async function Fiche({ slug }: { slug: Promise<string> }) {
  const vente = await getVente(await slug);
  if (!vente) notFound();

  const ref = await dateDuJour();
  const [utilisateur, estimation, duDepartement, duTribunal, centre, cabinet] = await Promise.all([
    utilisateurConnecte(),
    // Estimation (téléchargements DVF) inutile une fois l'audience passée
    vente.dateVente < ref ? undefined : getEstimationM2(vente),
    getVentesAVenir({ departement: vente.departementCode }),
    getVentesAVenir({ tribunal: vente.tribunalCode }),
    coordonneesCommune(vente.ville, vente.codePostal),
    // TODO : fiche du cabinet rattaché à la vente (une seule fiche de démonstration en attendant l'API)
    getCabinet(),
  ]);
  const abonne = Boolean(utilisateur?.abonnement);
  // Prix d'adjudication : formule Investisseur uniquement (comme la page Résultats)
  const prixAdjugeVisible = utilisateur?.abonnement?.formule === "Investisseur";

  const tribunal = getTribunal(vente.tribunalCode);
  const departement = getDepartement(vente.departementCode);
  const autresVentes = duDepartement.filter((v) => v.id !== vente.id);
  const autresVentesTribunal = duTribunal.filter((v) => v.id !== vente.id);
  const lienTribunal = tribunal ? `/tribunaux/${tribunal.slug}` : "/tribunaux";

  const adjugee = vente.prixAdjudication !== undefined;
  // Audience passée : plus de visite. Dans les 10 jours (adjugée ou résultat en attente), surenchère possible
  const passee = vente.dateVente < ref;
  const statut = statutResultat(vente, ref);
  const joursRestants = joursSurenchere(vente.dateVente, ref);
  const enSurenchere = passee && joursRestants >= 0 && (statut === "surenchere" || statut === "attente");
  const dateLimite = formatDateLongue(finSurenchere(vente.dateVente)).replace(/ \d{4}$/, "");
  const nomTribunal = tribunal ? `Tribunal judiciaire de ${tribunal.nom}` : "Tribunal judiciaire";
  const lieu = `${vente.ville} (${vente.codePostal})`;
  const montantConsignation = consignation(vente.miseAPrix);
  const visite = vente.visites[0];
  const descriptionVisible = !vente.reserveeAbonnes || abonne;
  // Descriptif découpé en points (une phrase par ligne)
  const points = vente.description
    .split(/(?<=\.)\s+(?=\p{Lu})/u)
    .map((p) => p.trim())
    .filter(Boolean);

  const miettes: Miette[] = [
    { href: "/ventes", label: "Ventes à venir" },
    ...(departement
      ? [{ href: `/departements/${departement.slug}`, label: `${departement.nom} (${departement.code})` }]
      : []),
    { label: `${vente.ville}, référence ${vente.id}` },
  ];

  type Chiffre = {
    libelle: string;
    valeur?: string;
    note?: string;
    mention?: string;
    accent?: boolean;
    leurre?: string;
    /** Affiche le délai de surenchère restant sous la valeur */
    surenchere?: boolean;
  };
  /** Donnée réservée : sans accès, seul le leurre est conservé (la vraie valeur ne part jamais au navigateur). */
  const reserve = (acces: boolean, c: Chiffre & { leurre: string }): Chiffre =>
    acces ? c : { libelle: c.libelle, accent: c.accent, leurre: c.leurre };

  // Audience passée : mise à prix et prix d'adjudication (ou résultat) à la place de l'estimation
  const ecartAdjudication = adjugee ? Math.round(((vente.prixAdjudication! - vente.miseAPrix) / vente.miseAPrix) * 100) : 0;
  const chiffres: Chiffre[] = [
    passee
      ? { libelle: "Mise à prix", valeur: formatPrix(vente.miseAPrix), note: "Montant de départ des enchères" }
      : {
          libelle: "Mise à prix",
          valeur: formatPrix(vente.miseAPrix),
          note: "Les enchères démarrent à ce montant",
          accent: true,
        },
    ...(passee
      ? [
          adjugee
            ? reserve(prixAdjugeVisible, {
                libelle: "Prix d'adjudication",
                valeur: formatPrix(vente.prixAdjudication!),
                note: `${ecartAdjudication >= 0 ? "+" : ""}${ecartAdjudication} % sur la mise à prix`,
                accent: true,
                leurre: "000 000 €",
              })
            : {
                libelle: "Prix d'adjudication",
                valeur: statut === "attente" ? "En attente" : etiquettesResultat[statut],
                note: statut === "attente" ? "Publié dès qu'il nous est communiqué" : undefined,
              },
        ]
      : []),
    ...(estimation && !passee
      ? [
          reserve(abonne, {
            libelle: "Estimation au m²",
            valeur: formatFourchetteM2(estimation.bas, estimation.haut),
            mention: estimation.dvf ? "Prix basé sur DVF et sur les enchères passées" : "Prix basé sur les enchères passées",
            accent: true,
            leurre: "0 000 – 0 000 €/m²",
          }),
        ]
      : []),
    reserve(abonne, {
      libelle: "Consignation",
      valeur: formatPrix(montantConsignation),
      note: "Chèque de banque à l'ordre de la CARPA ou caution bancaire",
      leurre: "00 000 €",
    }),
    // Date d'audience publique (calendrier, référencement)
    {
      libelle: "Audience",
      valeur: formatDate(vente.dateVente),
      surenchere: enSurenchere,
      note: `${formatDateLongue(vente.dateVente).replace(/ \d{4}$/, "")} à ${heure(vente.heureVente)}`,
    },
    reserve(abonne, {
      libelle: "Occupation",
      valeur: vente.occupation,
      note: vente.occupation === "Libre" ? "Libre de toute occupation" : "Selon le cahier des conditions",
      leurre: "Occupé",
    }),
  ];

  const etapes = enSurenchere
    ? [
        `Mandater un avocat du barreau ${tribunal ? `de ${tribunal.nom}` : "du tribunal"} : lui seul peut déclarer la surenchère.`,
        `Offrir au moins 10 % de plus que le prix d'adjudication, au greffe, au plus tard le ${dateLimite}.`,
        "Joindre une caution bancaire irrévocable ou un chèque de banque.",
        "Le bien est alors remis en vente lors d'une nouvelle audience, ouverte à tous.",
      ]
    : [
    visite
      ? `Visiter le bien le ${formatDateLongue(visite.date)
          .replace(/^\S+ /, "")
          .replace(/ \d{4}$/, "")} à ${heure(visite.debut)}.`
      : "Se renseigner sur la visite auprès de l'avocat poursuivant.",
    abonne
      ? `Préparer la consignation de ${formatPrix(montantConsignation)} : chèque de banque à l'ordre de la CARPA ou caution bancaire.`
      : "Préparer la consignation : chèque de banque à l'ordre de la CARPA ou caution bancaire.",
    `Mandater un avocat du barreau ${tribunal ? `de ${tribunal.nom}` : "du tribunal"} : lui seul peut porter les enchères.`,
    "Après l'audience : 10 jours de surenchère, puis 2 mois pour payer le prix et les frais.",
      ];

  return (
    <>
      <JsonLd donnees={donneesStructurees(vente)} />
      <JsonLd donnees={filAriane(miettes)} />

      <div className="container-site pt-8 pb-16">
        {/* En-tête */}
        <nav aria-label="Fil d'Ariane" className="text-xs text-muted print:hidden">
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

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
          <span
            className={`flex items-center gap-1.5 rounded-md px-2 py-0.5 font-medium ${
              adjugee ? "bg-[#e3f4ea] text-[#1f7a4a]" : passee ? "bg-surface text-ink/70" : "bg-[#e8eef8] text-[#1d4f91]"
            }`}
          >
            <span aria-hidden className="size-1.5 rounded-full bg-current" />
            {adjugee
              ? prixAdjugeVisible
                ? `Adjugée ${formatPrix(vente.prixAdjudication!)}`
                : "Adjugée"
              : passee
                ? etiquettesResultat[statut]
                : "À venir"}
          </span>
          {enSurenchere && (
            <span className={`flex items-center gap-1.5 rounded-md px-2 py-0.5 font-medium ${couleurSurenchere(joursRestants)}`}>
              Surenchère possible jusqu&apos;au {dateLimite}
              <span className="font-semibold tabular-nums">J-{joursRestants}</span>
            </span>
          )}
          <span className="flex items-center gap-1.5 text-muted">
            <Icone d={icones.document} className="size-3.5" />
            Publiée {vente.source ? `par ${vente.source.journal} ` : ""}le {formatDate(vente.datePublication)}
          </span>
        </div>

        <div className="mt-3 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <h1 className="text-3xl leading-tight font-bold sm:text-4xl">{titreLisible(vente.titre)}</h1>
            <p className="mt-2 text-muted">
              {lieu} · {nomTribunal} · Référence {vente.id}
            </p>
          </div>
          <ActionsVente id={vente.id} titre={`${titreLisible(vente.titre)} à ${vente.ville}`} />
        </div>

        {/* Photo */}
        <div className="relative mt-6 overflow-hidden rounded-2xl border border-line/70">
          {vente.image ? (
            // Photos transmises en petit format : affichées entières sur un fond flouté plutôt qu'agrandies.
            <div className="relative aspect-[4/3] bg-ink sm:aspect-[21/9]">
              <Image
                src={vente.image}
                alt=""
                fill
                sizes="10vw"
                className="scale-110 object-cover opacity-60 blur-2xl"
              />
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
            <div className="flex aspect-[2/1] w-full flex-col items-center justify-center gap-3 bg-[#f1ede8] bg-[repeating-linear-gradient(135deg,transparent_0_14px,rgb(0_0_0/0.035)_14px_15px)] p-6 text-center sm:aspect-[7/2]">
              <svg
                viewBox="0 0 24 24"
                className="size-7 text-ink/60"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden
              >
                <path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" />
                <path d="M10 20v-5h4v5" />
              </svg>
              <p className="max-w-md text-sm text-muted">
                Aucune photo n&apos;a été transmise pour ce bien.{" "}
                {abonne
                  ? "Le procès-verbal descriptif détaille son état."
                  : "La vue de la rue, à l'adresse exacte, est réservée aux abonnés."}
              </p>
            </div>
          )}
          {!adjugee && (
            <JoursRestants date={vente.dateVente} className="absolute top-4 right-4 rounded-md! px-2.5! py-1!" />
          )}
        </div>

        {/* Chiffres clés */}
        <dl className="mt-5 grid grid-cols-2 overflow-hidden rounded-2xl border border-line/70 bg-white sm:grid-cols-3 lg:grid-cols-5">
          {chiffres.map((c) => (
            <div
              key={c.libelle}
              className="border-line/70 p-4 not-last:border-b sm:border-r lg:border-b-0 lg:last:border-r-0"
            >
              <dt className="text-xs font-semibold">{c.libelle}</dt>
              {c.valeur === undefined && c.leurre ? (
                <>
                  {/* Réservé aux abonnés : seule une valeur factice est envoyée au navigateur */}
                  <dd className={`mt-1 font-display text-xl font-bold ${c.accent ? "text-brand" : ""}`}>
                    <Floute leurre={c.leurre} />
                  </dd>
                  <dd className="mt-1">
                    <MentionReservee />
                  </dd>
                </>
              ) : (
                <>
                  <dd className={`mt-1 font-display text-xl font-bold ${c.accent ? "text-brand" : ""}`}>{c.valeur}</dd>
                  {c.mention ? (
                    <dd className="mt-1 text-xs leading-snug text-muted italic">{c.mention}</dd>
                  ) : (
                    // Vente passée : chiffres seuls, sans phrase d'explication
                    !passee && c.note && <dd className="mt-1 text-xs leading-snug text-muted">{c.note}</dd>
                  )}
                  {c.surenchere && (
                    <dd className="mt-1.5">
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${couleurSurenchere(joursRestants)}`}
                        title={`Jusqu'au ${dateLimite}`}
                      >
                        Surenchère possible J-{joursRestants}
                      </span>
                    </dd>
                  )}
                </>
              )}
            </div>
          ))}
        </dl>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0 space-y-10">
            {/* Le bien */}
            <Section titre="Le bien">
              {descriptionVisible ? (
                points.length > 1 ? (
                  <ul className="list-disc space-y-1.5 pl-5 leading-relaxed text-ink/90 marker:text-brand">
                    {points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="leading-relaxed text-ink/90">{vente.description}</p>
                )
              ) : (
                <p className="text-muted">
                  Le descriptif de cette vente est réservé aux abonnés. <MentionReservee />
                </p>
              )}
              <dl className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                <div>
                  <dt className="inline font-semibold">Occupation : </dt>
                  <dd className="inline text-ink/80">
                    {abonne ? vente.occupation : <Floute leurre="Occupé" />}
                  </dd>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <dt className="font-semibold">Adresse :</dt>
                  {/* Visible de tous, abonnés ou non */}
                  <dd className="text-ink/80">{lieu}</dd>
                </div>
              </dl>
            </Section>

            {/* Visite (plus aucune visite une fois l'audience passée, surenchère comprise) */}
            {!passee && (
            <Section titre="Visite">
              <div className={carte}>
                {vente.visites.length ? (
                  <ul className="space-y-3">
                    {vente.visites.map((v) => (
                      <li key={v.date} className="flex flex-wrap items-center justify-between gap-3">
                        <span className="flex items-center gap-2 font-semibold">
                          <Icone d={icones.agenda} className="text-brand" />
                          <span className="first-letter:uppercase">
                            {formatDateLongue(v.date)} à {heure(v.debut)}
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
                          className="inline-flex items-center gap-1.5 text-sm text-brand-dark hover:text-brand print:hidden"
                        >
                          <Icone d={icones.agenda} />
                          Ajouter la visite à mon agenda
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted">Aucune date de visite n&apos;a encore été communiquée.</p>
                )}
                {!adjugee && (
                  <BoutonsRappel
                    id={vente.id}
                    visite={vente.visites.length > 0}
                    connecte={Boolean(utilisateur)}
                    suite={`/ventes/${vente.slug}`}
                  />
                )}
              </div>
            </Section>
            )}

            {/* Contenus réservés, ou débloqués pour les abonnés */}
            {abonne ? (
              <>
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
                </Section>
                {/* Calculatrice inutile une fois la vente terminée (gardée pendant la surenchère) */}
                {(!passee || enSurenchere) && (
                  <Section titre="Frais d'adjudication">
                    <SimulateurFrais id={vente.id} miseAPrix={vente.miseAPrix} surface={vente.surface} />
                  </Section>
                )}
              </>
            ) : (
              !adjugee && (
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
                  autresVentes={autresVentes.length}
                  complement={departement && dansDepartement(departement)}
                />
              )
            )}

            {/* Avocat */}
            <Section titre={passee ? "L'avocat qui a conduit la vente" : "L'avocat qui conduit la vente"}>
              <div className={carte}>
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 text-sm">
                    {abonne ? (
                      <>
                        <p className="text-base font-semibold">{cabinet.nom}</p>
                        {cabinet.barreau && <p className="text-muted">Avocats au barreau de {cabinet.barreau}</p>}
                      </>
                    ) : (
                      <>
                        <p className="text-base font-semibold">
                          <Floute leurre="Cabinet Prénom Nom & Associés" />
                        </p>
                        <p className="mt-1 text-muted">
                          <Floute leurre="00 rue de l'Exemple, 00000 Ville" />
                        </p>
                        <MentionReservee className="mt-2" />
                      </>
                    )}
                  </div>
                  <div className="grid shrink-0 gap-2 print:hidden">
                    {abonne ? (
                      <>
                        <a
                          href={`mailto:${cabinet.email}?subject=${encodeURIComponent(`Vente référence ${vente.id}, ${vente.ville}`)}`}
                          className="btn-primary"
                        >
                          Demande d&apos;informations
                        </a>
                        <Link href="/blog/avocat-ventes-encheres-immobilieres-judiciaires" className="btn-outline">
                          Trouver un avocat pour enchérir
                        </Link>
                      </>
                    ) : (
                      <>
                        <span aria-disabled className={boutonVerrouille}>
                          <Icone d={cadenas} className="size-3.5" />
                          Demande d&apos;informations
                        </span>
                        <span aria-disabled className={boutonVerrouille}>
                          <Icone d={cadenas} className="size-3.5" />
                          Trouver un avocat pour enchérir
                        </span>
                        <MentionReservee className="justify-center" />
                      </>
                    )}
                  </div>
                </div>

                {abonne && (
                  <>
                    {cabinet.description && (
                      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/80">{cabinet.description}</p>
                    )}
                    {cabinet.domaines.length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Domaines d'intervention">
                        {cabinet.domaines.map((d) => (
                          <li key={d} className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs text-brand-dark">
                            {d}
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-5 grid gap-5 border-t border-line/70 pt-5 text-sm sm:grid-cols-2">
                      <div>
                        <p className="text-xs font-semibold text-muted">Coordonnées</p>
                        <p className="mt-1.5 text-ink/80">
                          {cabinet.adresse}
                          <br />
                          {cabinet.codePostal} {cabinet.ville}
                        </p>
                        <a
                          href={`tel:${cabinet.telephone.replace(/\s/g, "")}`}
                          className="mt-1.5 block font-semibold hover:text-brand"
                        >
                          {cabinet.telephone}
                        </a>
                        <a href={`mailto:${cabinet.email}`} className="block text-brand-dark hover:text-brand">
                          {cabinet.email}
                        </a>
                        {cabinet.siteWeb && (
                          <a
                            href={cabinet.siteWeb}
                            target="_blank"
                            rel="noopener"
                            className="block truncate text-brand-dark hover:text-brand"
                          >
                            {cabinet.siteWeb.replace(/^https?:\/\//, "")}
                          </a>
                        )}
                      </div>
                      {cabinet.avocats.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-muted">Avocats du cabinet</p>
                          <ul className="mt-1.5 space-y-2">
                            {cabinet.avocats.map((a) => (
                              <li key={a.nom}>
                                <span className="font-medium">{a.nom}</span>{" "}
                                <span className="text-muted">· {a.fonction}</span>
                                {(a.telephone || a.email) && (
                                  <span className="block text-xs text-ink/70">
                                    {a.telephone}
                                    {a.telephone && a.email && " · "}
                                    {a.email && (
                                      <a href={`mailto:${a.email}`} className="hover:text-brand">
                                        {a.email}
                                      </a>
                                    )}
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </Section>

            {/* Carte */}
            <Section titre={`${vente.ville}${departement ? `, ${departement.nom}` : ""}`}>
              <OngletsCarte
                lieu={`${vente.ville} ${vente.codePostal}, France`}
                commune={lieu}
                centre={centre}
                abonne={abonne}
              />
            </Section>

            {/* Tribunal */}
            <Section titre="Le tribunal">
              <div className={carte}>
                <p className="font-semibold">{nomTribunal}</p>
                <p className="mt-2 text-sm text-muted">
                  Audience le {formatDateLongue(vente.dateVente)} à {heure(vente.heureVente)}. Les audiences sont
                  publiques. Le cahier des conditions de vente peut être consulté au greffe du juge de l&apos;exécution
                  ou au cabinet de l&apos;avocat poursuivant.
                </p>
              </div>
            </Section>

            {/* Autres ventes du même tribunal */}
            <section>
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 className="text-lg font-bold">Les autres ventes au {nomTribunal.replace(/^T/, "t")}</h2>
                {autresVentesTribunal.length > 3 && (
                  <Link href={lienTribunal} className="text-sm font-semibold text-brand-dark hover:text-brand">
                    Les {autresVentesTribunal.length} ventes →
                  </Link>
                )}
              </div>
              {autresVentesTribunal.length > 0 ? (
                /* Une seule ligne : défilement horizontal sur mobile, 3 colonnes au-delà */
                <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0">
                  {autresVentesTribunal.slice(0, 3).map((v) => (
                    <li key={v.id} className="w-56 shrink-0 snap-start sm:w-auto">
                      <CarteVenteMini vente={v} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-lg border border-dashed border-line bg-white px-4 py-5 text-center text-sm text-muted">
                  Aucune autre vente à venir à ce tribunal pour le moment.
                </p>
              )}
            </section>
          </div>

          {/* Colonne latérale */}
          <aside className="space-y-5 print:hidden">
            {/* Vente terminée : plus rien à enchérir */}
            {(!passee || enSurenchere) && (
            <div className={carte}>
              <h2 className="text-lg font-bold">{enSurenchere ? "Pour surenchérir sur cette vente" : "Pour enchérir sur cette vente"}</h2>
              <ol className="mt-4 space-y-3 text-sm">
                {etapes.map((e, i) => (
                  <li key={e} className="flex gap-3">
                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand text-[11px] font-bold text-white">
                      {i + 1}
                    </span>
                    <span className="text-ink/80">{e}</span>
                  </li>
                ))}
              </ol>
              {abonne ? (
                <Link href="/blog/avocat-ventes-encheres-immobilieres-judiciaires" className="btn-primary mt-5 w-full">
                  Trouver un avocat{tribunal ? ` à ${tribunal.nom}` : ""}
                </Link>
              ) : (
                <>
                  <span aria-disabled className={`${boutonVerrouille} mt-5 w-full`}>
                    <Icone d={cadenas} className="size-3.5" />
                    Trouver un avocat{tribunal ? ` à ${tribunal.nom}` : ""}
                  </span>
                  <MentionReservee className="mt-2 w-full justify-center" />
                </>
              )}
              <Link href="/guide" className="mt-4 block text-sm font-semibold text-brand-dark hover:text-brand">
                Le guide complet des enchères →
              </Link>
            </div>
            )}

            <div className={carte}>
              <h2 className="text-lg font-bold">L&apos;annonce</h2>
              <p className="mt-2 text-sm text-ink/80">
                Annonce légale publiée le {formatDate(vente.datePublication)}
                {vente.source && (
                  <>
                    {" "}
                    dans <strong className="font-semibold">{vente.source.journal}</strong>
                    {vente.source.editeur && `, ${vente.source.editeur}`}
                  </>
                )}
                .
              </p>
              {!abonne && (
                <div className="mt-4">
                  <dl className="grid grid-cols-3 gap-2 text-center">
                    {["Vues", "Favoris", "Alertes"].map((l, i) => (
                      <div key={l} className="rounded-lg bg-surface/70 px-2 py-2.5">
                        <dd className="font-display text-lg font-bold">
                          <Floute leurre={["000", "00", "0"][i]} />
                        </dd>
                        <dt className="text-[11px] text-muted">{l}</dt>
                      </div>
                    ))}
                  </dl>
                  <MentionReservee className="mt-2" />
                </div>
              )}
              <Link
                href="/contact"
                className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted underline hover:text-ink"
              >
                <Icone d={<path d="M5 21V4h11l-1.5 4L16 12H5" />} className="size-3.5" />
                Signaler une erreur dans l&apos;annonce
              </Link>
            </div>

            {autresVentes.length > 0 && departement && (
              <div className={carte}>
                <h2 className="text-lg font-bold">
                  Autres ventes{" "}
                  {dansDepartement(departement)
                    .replace(/^dans /, "en ")
                    .replace(/^en (le|la|les|l') ?/, "en ")}
                </h2>
                <ul className="mt-2 divide-y divide-line/70">
                  {autresVentes.slice(0, 4).map((v) => (
                    <li key={v.id}>
                      <Link href={`/ventes/${v.slug}`} className="group flex justify-between gap-3 py-3 text-sm">
                        <span className="min-w-0">
                          <span className="block truncate font-semibold group-hover:text-brand">
                            {titreLisible(v.titre)}
                          </span>
                          <span className="text-xs text-muted">
                            {v.ville} · audience le {formatDate(v.dateVente)}
                          </span>
                        </span>
                        <span className="font-bold whitespace-nowrap">{formatPrix(v.miseAPrix)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/departements/${departement.slug}`}
                  className="mt-2 inline-block text-sm font-semibold text-brand-dark hover:text-brand"
                >
                  Les {duDepartement.length} ventes {deDepartement(departement)} →
                </Link>
              </div>
            )}
          </aside>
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
