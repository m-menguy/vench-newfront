import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import {
  Badge,
  boutonPrincipal,
  boutonSecondaire,
  carte,
  date,
  dateCourte,
  euros,
  fmt,
  heure,
  LienRetour,
  Picto,
  pictos,
  ZoneDepot,
} from "@/components/backoffice/ui";
import { VisibiliteAnnonce } from "@/components/backoffice/VisibiliteAnnonce";
import {
  debutPeriode,
  getAnnonce,
  getAnnonces,
  jours,
  LIBELLE_STATUT,
  statutAnnonce,
} from "@/lib/espace-pro";
import { dateDuJour } from "@/lib/ventes";
import { exigerProfessionnel } from "@/lib/session";

/** Annonces du cabinet connues au build (le menu du site lit l'URL, qui doit donc être prérendue). */
export async function generateStaticParams() {
  return (await getAnnonces()).map((a) => ({ id: String(a.id) }));
}

export const metadata: Metadata = { title: "Annonce" };

const etiquette = "text-xs text-muted";
const pourcent = (n: number, total: number) =>
  total
    ? `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format((n / total) * 100)} %`
    : "–";

async function Contenu({ id: idPromise }: { id: Promise<string> }) {
  const id = await idPromise;
  await exigerProfessionnel(`/espace-professionnel/annonces/${id}`);
  const a = await getAnnonce(Number(id));
  if (!a) notFound();

  const ref = await dateDuJour();
  const statut = statutAnnonce(a, ref);
  const restant = jours(a.audience.date, ref);
  const telechargements = a.documents.reduce(
    (t, d) => t + d.telechargements,
    0,
  );
  const totalClics =
    a.clicsDetail.documents +
    a.clicsDetail.telephone +
    a.clicsDetail.email +
    a.clicsDetail.site;
  const tauxClic = a.vues ? pourcent(a.clics, a.vues) : "–";

  const infos = [
    {
      libelle: "Mise à prix",
      valeur: <span className="text-brand">{euros(a.miseAPrix)}</span>,
    },
    {
      libelle: "Audience",
      valeur: `${date(a.audience.date)} à ${heure(a.audience.heure)}`,
      note:
        restant > 0
          ? `Dans ${restant} jours`
          : restant === 0
            ? "Aujourd'hui"
            : "Audience passée",
    },
    { libelle: "Tribunal", valeur: a.tribunal, note: a.chambre },
    {
      libelle: "Visite",
      valeur: a.visite
        ? `${date(a.visite.date)} à ${heure(a.visite.heure)}`
        : "Non communiquée",
      note: a.visite ? "Par votre commissaire de justice" : undefined,
    },
  ];

  const statistiques = [
    {
      picto: pictos.oeil,
      libelle: "Vues",
      valeur: a.vues,
      note: `${fmt(Math.round(a.vues / 30))} par jour en moyenne`,
    },
    {
      picto: pictos.clic,
      libelle: "Clics",
      valeur: a.clics,
      note: `${tauxClic} des visiteurs`,
    },
    {
      picto: pictos.coeur,
      libelle: "Ajouts en favoris",
      valeur: a.favoris,
      note: "Abonnés qui suivent cette vente",
    },
  ];

  const clics = [
    { libelle: "Documents téléchargés", n: a.clicsDetail.documents },
    { libelle: "Téléphone affiché", n: a.clicsDetail.telephone },
    { libelle: "Email du cabinet", n: a.clicsDetail.email },
    { libelle: "Site du cabinet", n: a.clicsDetail.site },
  ];

  return (
    <div className="space-y-6">
      <LienRetour href="/espace-professionnel/annonces">
        Retour à mes annonces
      </LienRetour>

      <div>
        <p className="flex flex-wrap items-center gap-2 text-xs text-muted">
          <Badge
            ton={
              statut === "a-venir"
                ? "bleu"
                : statut === "adjugee"
                  ? "vert"
                  : "gris"
            }
          >
            {LIBELLE_STATUT[statut]}
          </Badge>
          Publiée par votre cabinet le {date(a.publieeLe)} · Réf. {a.reference}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          {a.titreLong}
        </h1>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
          <Picto d={pictos.lieu} className="size-3.5" />
          {a.adresse}, {a.codePostal} {a.ville}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <VisibiliteAnnonce
            visible={a.visible}
            miseEnValeur={a.miseEnValeur}
          />
          <Link
            href={`/ventes?reference=${a.reference}`}
            className={boutonSecondaire}
          >
            Voir l&apos;annonce publique
          </Link>
          {/* TODO : formulaire de modification de l'annonce */}
          <button type="button" className={boutonPrincipal}>
            Modifier l&apos;annonce
          </button>
        </div>
      </div>

      <dl
        className={`${carte} grid grid-cols-2 divide-line/70 lg:grid-cols-4 lg:divide-x`}
      >
        {infos.map((i) => (
          <div key={i.libelle} className="p-5">
            <dt className={etiquette}>{i.libelle}</dt>
            <dd className="mt-1 text-lg font-bold">{i.valeur}</dd>
            {i.note && <dd className={etiquette}>{i.note}</dd>}
          </div>
        ))}
      </dl>

      <section
        className={`${carte} flex flex-wrap items-center justify-between gap-4 p-5`}
        aria-label="Résultat de la vente"
      >
        <div className="flex gap-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-md bg-surface text-ink/70">
            <Picto d={pictos.marteau} />
          </span>
          <div>
            <p className="text-sm font-semibold">Résultat de la vente</p>
            <p className="text-xs text-muted">
              {statut === "a-venir"
                ? `Vous pourrez le saisir dès la fin de l'audience du ${date(a.audience.date)}. Il s'affichera sur l'annonce et dans les résultats d'adjudication.`
                : statut === "audience-passee"
                  ? "L'audience a eu lieu : indiquez son issue pour la publier sur l'annonce et dans les résultats d'adjudication."
                  : `Résultat publié : ${LIBELLE_STATUT[statut].toLowerCase()}${a.resultat?.prix ? ` à ${euros(a.resultat.prix)}` : ""}.`}
            </p>
          </div>
        </div>
        {statut === "a-venir" ? (
          <span
            aria-disabled
            className={`${boutonSecondaire} cursor-not-allowed opacity-50`}
          >
            Saisir le résultat
          </span>
        ) : (
          <Link
            href={`/espace-professionnel/annonces/${a.id}/resultat`}
            className={
              statut === "audience-passee" ? boutonPrincipal : boutonSecondaire
            }
          >
            {statut === "audience-passee"
              ? "Saisir le résultat"
              : "Modifier le résultat"}
          </Link>
        )}
      </section>

      {/* Statistiques */}
      <section aria-labelledby="stats-titre" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="stats-titre" className="text-xl font-bold">
            Statistiques
          </h2>
          <p className={etiquette}>
            30 derniers jours, du {dateCourte(debutPeriode(ref))} au {date(ref)}
          </p>
        </div>
        <dl className="grid gap-4 md:grid-cols-3">
          {statistiques.map((s) => (
            <div key={s.libelle} className={`${carte} p-5`}>
              <dt className="flex items-center gap-1.5 text-xs font-medium text-ink/70">
                <Picto d={s.picto} className="size-3.5" />
                {s.libelle}
              </dt>
              <dd className="mt-2 text-3xl font-bold">{fmt(s.valeur)}</dd>
              <dd className={etiquette}>{s.note}</dd>
            </div>
          ))}
        </dl>
        <div className={`${carte} p-5`}>
          <p className="text-sm font-semibold">
            Détail des {fmt(totalClics)} clics
          </p>
          <dl className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {clics.map((c) => (
              <div key={c.libelle}>
                <dt className={etiquette}>{c.libelle}</dt>
                <dd className="mt-0.5 text-xl font-bold">
                  {fmt(c.n)}{" "}
                  <span className="text-xs font-normal text-muted">
                    {pourcent(c.n, totalClics)}
                  </span>
                </dd>
                <dd className="mt-1.5 h-1 overflow-hidden rounded-full bg-surface">
                  <span
                    className="block h-full rounded-full bg-brand"
                    style={{
                      width: totalClics ? `${(c.n / totalClics) * 100}%` : 0,
                    }}
                  />
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-xs text-muted">
            Le téléphone et l&apos;email ne sont comptés que s&apos;ils sont
            visibles dans votre{" "}
            <Link
              href="/espace-professionnel/profil"
              className="text-brand-dark underline underline-offset-2"
            >
              profil du cabinet
            </Link>
            .
          </p>
        </div>
      </section>

      {/* Photos */}
      <section className={`${carte} p-5`} aria-labelledby="photos-titre">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="photos-titre" className="text-lg font-bold">
              Photos
            </h2>
            <p className={etiquette}>
              {a.photos.length} photos. Faites-les glisser pour changer
              l&apos;ordre : la première est la photo principale.
            </p>
          </div>
          <button type="button" className={boutonSecondaire}>
            <Picto d={pictos.envoi} />
            Ajouter des photos
          </button>
        </div>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {a.photos.map((p, i) => (
            <li key={p}>
              <div className="relative grid aspect-[4/3] cursor-grab place-items-center rounded-lg border border-line/70 bg-[repeating-linear-gradient(135deg,var(--color-surface)_0_8px,white_8px_16px)] text-ink/35">
                <Picto d={pictos.image} className="size-5" />
                {i === 0 && (
                  <span className="absolute top-1.5 left-1.5 rounded bg-ink px-1.5 py-0.5 text-[0.65rem] font-semibold text-white">
                    Principale
                  </span>
                )}
                <button
                  type="button"
                  title="Supprimer la photo"
                  className="absolute right-1.5 bottom-1.5 grid size-6 place-items-center rounded bg-white/90 text-ink/60 hover:text-red-700"
                >
                  <Picto d={pictos.corbeille} className="size-3.5" />
                </button>
              </div>
              <p className="mt-1 text-xs text-ink/70">{p}</p>
            </li>
          ))}
        </ul>
        <ZoneDepot
          texte="photos"
          aide="JPG ou PNG, 20 Mo maximum par photo."
          accept="image/jpeg,image/png"
        />
      </section>

      {/* Documents */}
      <section
        id="documents"
        className={`${carte} scroll-mt-24 p-5`}
        aria-labelledby="documents-titre"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="documents-titre" className="text-lg font-bold">
              Documents
            </h2>
            <p className={etiquette}>
              {a.documents.length} documents · {fmt(telechargements)}{" "}
              téléchargements sur 30 jours.{" "}
              <Link
                href="/espace-professionnel/anonymisation"
                className="font-semibold text-brand-dark underline underline-offset-2"
              >
                Gérer l&apos;anonymisation
              </Link>
            </p>
          </div>
          <button type="button" className={boutonSecondaire}>
            <Picto d={pictos.plus} />
            Ajouter un document
          </button>
        </div>
        <div className="relative mt-4 overflow-x-auto">
          <table className="w-full min-w-[44rem] text-sm">
            <thead className="border-b border-line/70 text-left text-xs text-ink/70">
              <tr>
                <th scope="col" className="py-2 pr-3 font-semibold">
                  Document
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  Ajouté le
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  Anonymisation
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">
                  Téléchargements (30 j)
                </th>
                <th scope="col" className="py-2 pl-3 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {a.documents.map((d) => (
                <tr key={d.id}>
                  <td className="py-3 pr-3">
                    <span className="flex items-center gap-2.5">
                      <span className="grid size-8 shrink-0 place-items-center rounded-md bg-surface text-ink/60">
                        <Picto d={pictos.document} />
                      </span>
                      <span>
                        <span className="block font-medium">{d.libelle}</span>
                        <span className="block text-xs text-muted">
                          PDF · {d.poids}
                          {d.precision && ` · ${d.precision}`}
                        </span>
                      </span>
                    </span>
                  </td>
                  <td className="px-3 py-3 text-ink/80">{date(d.ajouteLe)}</td>
                  <td className="px-3 py-3">
                    {d.anonymisation === "anonymise" ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <Picto d={pictos.coche} className="size-3.5" />
                        Anonymisé
                      </span>
                    ) : d.anonymisation === "a-verifier" ? (
                      <Link
                        href="/espace-professionnel/anonymisation"
                        className="text-brand-dark underline underline-offset-2"
                      >
                        À vérifier
                      </Link>
                    ) : (
                      <span className="text-muted">Non nécessaire</span>
                    )}
                  </td>
                  <td className="px-3 py-3 text-right font-semibold tabular-nums">
                    {d.telechargements}
                  </td>
                  <td className="py-3 pl-3">
                    <span className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        title="Télécharger"
                        className="grid size-8 place-items-center rounded text-ink/60 hover:text-brand"
                      >
                        <Picto d={pictos.telecharger} />
                      </button>
                      <button
                        type="button"
                        className="rounded border border-line px-2.5 py-1 text-xs font-medium hover:border-brand hover:text-brand"
                      >
                        Remplacer
                      </button>
                      <button
                        type="button"
                        title="Supprimer"
                        className="grid size-8 place-items-center rounded text-ink/60 hover:text-red-700"
                      >
                        <Picto d={pictos.corbeille} />
                      </button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ZoneDepot
          texte="documents"
          aide="PDF, 20 Mo maximum. Les documents qui contiennent des données personnelles passent par l'anonymisation avant publication."
          accept="application/pdf"
        />
      </section>
    </div>
  );
}

export default function AnnoncePage({
  params,
}: PageProps<"/espace-professionnel/annonces/[id]">) {
  return (
    <Suspense
      fallback={
        <div aria-hidden className="h-64 animate-pulse rounded-2xl bg-white" />
      }
    >
      <Contenu id={params.then((p) => p.id)} />
    </Suspense>
  );
}
