import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { JsonLd } from "@/components/JsonLd";
import { FiltresActifs } from "@/components/filtres/FiltresActifs";
import { PanneauFiltres, TriVentes } from "@/components/filtres/PanneauFiltres";
import { titreCarte } from "@/components/VenteCard";
import { Icone } from "@/components/vente/Icone";
import { cadenas, Floute } from "@/components/vente/Reserve";
import { Pagination, Squelette } from "@/components/ventes/Pagination";
import { formatDate, formatPrix } from "@/lib/format";
import { formatEuros, prixFormule } from "@/lib/offres";
import {
  nombreFiltres,
  parseFiltres,
  urlVentes,
  type SearchParams,
} from "@/lib/search-params";
import { construireMetadata, filAriane } from "@/lib/seo";
import { utilisateurConnecte } from "@/lib/session";
import { chiffresCles } from "@/lib/site";
import type { StatutResultat, Vente } from "@/lib/types";
import {
  DELAI_SURENCHERE,
  getResultats,
  getTribunal,
  statutResultat,
  dateDuJour,
} from "@/lib/ventes";

export const metadata: Metadata = construireMetadata({
  titre: "Résultats des ventes aux enchères immobilières",
  description:
    "Les résultats des ventes aux enchères immobilières judiciaires : adjudications, surenchères, carences et ventes reportées, par tribunal, département et type de bien.",
  chemin: "/resultats",
});

const PAR_PAGE = 15;
const nombre = new Intl.NumberFormat("fr-FR");

export default function ResultatsPage({
  searchParams,
}: PageProps<"/resultats">) {
  return (
    <div className="bg-[#faf8f6]">
      <JsonLd donnees={filAriane([{ label: "Résultats" }])} />
      <div className="container-site pt-8 pb-16">
        <nav aria-label="Fil d'Ariane" className="text-xs text-muted">
          <ol className="flex flex-wrap gap-1">
            <li>
              <Link href="/" className="hover:text-brand">
                Accueil
              </Link>
            </li>
            <li className="text-ink before:mr-1 before:text-muted before:content-['›']">
              Résultats
            </li>
          </ol>
        </nav>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Résultats des ventes aux enchères immobilières
        </h1>
        <p className="mt-2 max-w-3xl text-muted">
          {nombre.format(chiffresCles.resultats)} ventes jugées. Après chaque
          audience, l&apos;équipe Vench relève le résultat auprès des avocats,
          des greffes et des tribunaux : 85 % des résultats sont en ligne sous 3
          jours.
        </p>

        <Suspense fallback={<Squelette />}>
          <Liste searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function Liste({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const filtres = parseFiltres(sp);
  const [ventes, sansDate, utilisateur, ref] = await Promise.all([
    getResultats(filtres),
    getResultats({ ...filtres, date: undefined }),
    utilisateurConnecte(),
    dateDuJour(),
  ]);
  // Les prix d'adjudication sont réservés à la formule Investisseur
  const prixVisibles = utilisateur?.abonnement?.formule === "Investisseur";
  const datesVente = [...new Set(sansDate.map((v) => v.dateVente))];
  const nbPages = Math.max(1, Math.ceil(ventes.length / PAR_PAGE));
  const page = Math.min(nbPages, Math.max(1, Number(sp.page) || 1));
  const visibles = ventes.slice((page - 1) * PAR_PAGE, page * PAR_PAGE);
  const nbFiltres = nombreFiltres(filtres);

  return (
    <div className="mt-8 grid gap-4 lg:grid-cols-[16.5rem_1fr] lg:gap-10">
      <aside aria-label="Filtres">
        <PanneauFiltres
          key={urlVentes(filtres, { chemin: "/resultats" })}
          mode="resultats"
          filtres={filtres}
          total={ventes.length}
          datesAudience={datesVente}
          nbFiltres={nbFiltres}
          vue="liste"
        />
      </aside>

      <div className="min-w-0">
        {!prixVisibles && (
          <div className="mb-5 flex flex-col gap-4 rounded-xl border border-brand/25 bg-brand-soft px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex gap-2.5 text-sm text-ink/85">
              <Icone d={cadenas} className="mt-0.5 size-4 text-brand-dark" />
              <span>
                Les prix d&apos;adjudication sont réservés aux abonnés
                Investisseur. Le résultat de chaque vente reste visible :
                adjugée, surenchère, carence, vente reportée…
              </span>
            </p>
            <Link
              href="/abonnement"
              className="btn-primary shrink-0 px-4 py-2.5 text-sm"
            >
              Débloquer dès{" "}
              {formatEuros(prixFormule("investisseur", "departement", "mois"))}{" "}
              par mois
            </Link>
          </div>
        )}

        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className="text-sm font-semibold text-ink">
            {nombre.format(ventes.length)} résultat
            {ventes.length > 1 ? "s" : ""}
          </p>
          <FiltresActifs filtres={filtres} chemin="/resultats" />
        </div>
        <div className="mb-4">
          <TriVentes defaut={filtres.tri ?? "date"} mode="resultats" />
        </div>

        {visibles.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line bg-white p-10 text-center text-muted">
            Aucun résultat ne correspond à vos critères.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-line/80 bg-white">
            <table className="w-full text-left text-sm sm:min-w-[36rem]">
              <thead className="hidden border-b border-line/80 text-xs text-muted sm:table-header-group">
                <tr>
                  <th className="px-4 py-3 font-medium">Bien</th>
                  <th className="px-4 py-3 text-right font-medium">
                    Mise à prix
                  </th>
                  <th className="w-56 px-4 py-3 font-medium">Résultat</th>
                </tr>
              </thead>
              <tbody className="block divide-y divide-line/60 sm:table-row-group">
                {visibles.map((v) => (
                  <Ligne
                    key={v.id}
                    vente={v}
                    statut={statutResultat(v, ref)}
                    ref_={ref}
                    prixVisibles={prixVisibles}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          filtres={filtres}
          vue="liste"
          page={page}
          nbPages={nbPages}
          chemin="/resultats"
        />

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <section className="rounded-2xl border border-line/70 bg-white p-6">
            <h2 className="text-lg font-bold">Lire un résultat</h2>
            <dl className="mt-3 space-y-3 text-sm">
              {definitions.map(([terme, texte]) => (
                <div key={terme}>
                  <dt className="font-semibold">{terme}</dt>
                  <dd className="mt-0.5 text-muted">{texte}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="rounded-2xl bg-ink p-6 text-white">
            <h2 className="text-lg font-bold">
              Des statistiques sur votre secteur ?
            </h2>
            <p className="mt-3 text-sm text-white/70">
              Prix d&apos;adjudication moyens, écarts avec la mise à prix, taux
              de carence : nous préparons des études par tribunal, département
              ou type de bien pour les professionnels.
            </p>
            <Link
              href="/contact"
              className="mt-4 inline-block text-sm font-semibold text-brand-light hover:text-brand"
            >
              Nous contacter →
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}

const definitions = [
  [
    "Adjugée",
    "Le bien a trouvé preneur à l'audience : le prix indiqué est celui de la dernière enchère.",
  ],
  [
    "Surenchère possible",
    `Pendant ${DELAI_SURENCHERE} jours après l'audience, toute personne peut surenchérir d'au moins 10 % : le bien est alors remis en vente.`,
  ],
  [
    "Vente non requise",
    "Le créancier n'a pas demandé la vente le jour de l'audience (accord, paiement de la dette…).",
  ],
  [
    "Carence d'enchères",
    "Aucune enchère n'a été portée : le bien peut être remis en vente à une mise à prix inférieure.",
  ],
  ["Vente reportée", "Le juge a renvoyé la vente à une audience ultérieure."],
] as const;

const etiquettes: Record<StatutResultat, string> = {
  adjugee: "Adjugée",
  surenchere: "Surenchère possible",
  "non-requise": "Vente non requise",
  carence: "Carence d'enchères",
  reportee: "Vente reportée",
  attente: "Résultat en attente",
};

function Ligne({
  vente: v,
  statut,
  ref_,
  prixVisibles,
}: {
  vente: Vente;
  statut: StatutResultat;
  ref_: string;
  prixVisibles: boolean;
}) {
  const tribunal = getTribunal(v.tribunalCode);
  const adjuge = statut === "adjugee" || statut === "surenchere";
  const joursRestants =
    DELAI_SURENCHERE -
    Math.round((Date.parse(ref_) - Date.parse(v.dateVente)) / 86_400_000);
  const ecart = adjuge
    ? Math.round(((v.prixAdjudication! - v.miseAPrix) / v.miseAPrix) * 100)
    : 0;

  return (
    // Mobile : bien et mise à prix sur une ligne, résultat en dessous ; tableau classique dès sm
    <tr className="grid grid-cols-[minmax(0,1fr)_auto] align-top sm:table-row">
      <td className="px-4 pt-4 sm:py-4">
        <Link
          href={`/ventes/${v.slug}`}
          className="font-semibold hover:text-brand"
        >
          {titreCarte(v)}
        </Link>
        <p className="mt-0.5 text-muted">
          {v.ville} ({v.departementCode})
        </p>
        <p className="mt-0.5 text-xs text-muted">
          Vendu le {formatDate(v.dateVente)}
          {tribunal && ` · TJ de ${tribunal.nom}`}
        </p>
      </td>
      <td className="px-4 pt-4 text-right font-bold whitespace-nowrap sm:py-4">
        <span className="block text-xs font-normal text-muted sm:hidden">
          Mise à prix
        </span>
        {formatPrix(v.miseAPrix)}
      </td>
      <td className="col-span-2 px-4 pt-3 pb-4 sm:py-4">
        {statut === "surenchere" && (
          <span className="mb-2 inline-block rounded-md bg-[#efe9fb] px-2 py-0.5 text-xs font-medium text-[#5b3aa6]">
            Surenchère possible, encore {joursRestants} jour
            {joursRestants > 1 ? "s" : ""}
          </span>
        )}
        {adjuge ? (
          prixVisibles ? (
            <div className="rounded-lg bg-[#e3f4ea] px-3 py-2">
              <p className="text-xs text-[#1f7a4a]">Adjugé à</p>
              <p className="text-lg leading-tight font-bold text-[#17603a]">
                {formatPrix(v.prixAdjudication!)}
              </p>
              <p className="text-xs text-[#1f7a4a]">
                {ecart >= 0 ? "+" : ""}
                {ecart} % sur la mise à prix
              </p>
            </div>
          ) : (
            <div className="rounded-lg border-l-2 border-brand bg-surface/70 px-3 py-2">
              <p className="text-xs text-muted">Adjugé à</p>
              <p className="text-lg leading-tight font-bold">
                <Floute leurre="000 000 €" />
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted">
                <Icone d={cadenas} className="size-3 text-brand-dark" />
                Réservé aux abonnés Investisseur
              </p>
            </div>
          )
        ) : statut === "attente" ? (
          <div>
            <span className="inline-block rounded-md bg-surface px-2 py-0.5 text-xs font-medium text-ink/70">
              {etiquettes[statut]}
            </span>
            <Link
              href="/contact"
              className="mt-1.5 block text-xs font-semibold text-brand-dark hover:text-brand"
            >
              Demande de résultat
            </Link>
          </div>
        ) : (
          <span className="inline-block rounded-md bg-surface px-2 py-0.5 text-xs font-medium text-ink/70">
            {etiquettes[statut]}
          </span>
        )}
      </td>
    </tr>
  );
}
