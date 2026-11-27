import Link from "next/link";
import { Suspense } from "react";

import { FiltresActifs } from "@/components/filtres/FiltresActifs";
import { PanneauFiltres, TriVentes } from "@/components/filtres/PanneauFiltres";
import { CarteVenteCompacte } from "@/components/selection/CarteVenteCompacte";
import { titreCarte } from "@/components/VenteCard";
import { Pagination, Squelette } from "@/components/ventes/Pagination";
import {
  Alentours,
  EnTete,
  SelectSousZone,
} from "@/components/ventes/Territoire";
import { formatDate, formatPrix } from "@/lib/format";
import { formatEuros, prixDAppel, prixFormule } from "@/lib/offres";
import {
  nombreFiltres,
  parseFiltres,
  urlVentes,
  type SearchParams,
} from "@/lib/search-params";
import type { Vente } from "@/lib/types";
import { contexteTerritorial } from "@/lib/territoires";
import { utilisateurConnecte } from "@/lib/session";
import { getVentesAVenir, type FiltresVentes } from "@/lib/ventes";

const PAR_PAGE = 12;
const nombre = new Intl.NumberFormat("fr-FR");

/** Page de liste des ventes à venir, contextualisée quand la recherche porte sur une région, un département ou une commune. */
export function PageVentes({
  searchParams,
  departementFixe,
}: {
  searchParams: Promise<SearchParams>;
  /** Pages /departements/[slug] : département imposé (résolu dans la zone de chargement) */
  departementFixe?: Promise<string>;
}) {
  return (
    <div className="bg-[#faf8f6]">
      <div className="container-site pt-8 pb-16">
        <Suspense fallback={<Squelette />}>
          <Resultats
            searchParams={searchParams}
            departementFixe={departementFixe}
          />
        </Suspense>
      </div>
    </div>
  );
}

async function Resultats({
  searchParams,
  departementFixe,
}: {
  searchParams: Promise<SearchParams>;
  departementFixe?: Promise<string>;
}) {
  const [sp, departementImpose] = await Promise.all([
    searchParams,
    departementFixe,
  ]);
  const filtres = parseFiltres(sp);
  if (departementImpose) filtres.departement = departementImpose;
  // Occupation réservée aux abonnés : filtre ignoré sinon (il permettrait de la déduire)
  const abonne = Boolean((await utilisateurConnecte())?.abonnement);
  if (!abonne) delete filtres.occupations;
  const vue = sp.vue === "tableau" ? "tableau" : "liste";
  const [ventes, sansDate, toutes] = await Promise.all([
    getVentesAVenir(filtres),
    // Jours d'audience proposés dans le calendrier : tous ceux qui correspondent aux autres critères
    getVentesAVenir({ ...filtres, date: undefined }),
    // Toutes les ventes à venir : compteurs par commune, département et région
    getVentesAVenir(),
  ]);
  const zone = contexteTerritorial(filtres, toutes);
  const datesAudience = [...new Set(sansDate.map((v) => v.dateVente))];

  const nbPages = Math.max(1, Math.ceil(ventes.length / PAR_PAGE));
  const page = Math.min(nbPages, Math.max(1, Number(sp.page) || 1));
  const visibles = ventes.slice((page - 1) * PAR_PAGE, page * PAR_PAGE);
  const nbFiltres = nombreFiltres(filtres);

  return (
    <>
      <EnTete zone={zone} />
      <div className="mt-8 grid gap-4 lg:grid-cols-[16.5rem_1fr] lg:gap-10">
        <aside aria-label="Filtres">
          {/* La clé réinitialise les champs quand l'URL change (retour arrière, réinitialisation) */}
          <PanneauFiltres
            key={urlVentes(filtres, { vue })}
            filtres={filtres}
            total={ventes.length}
            datesAudience={datesAudience}
            nbFiltres={nbFiltres}
            vue={vue}
            occupationReservee={!abonne}
          />
        </aside>

        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="text-sm font-semibold text-ink">
              {nombre.format(ventes.length)} vente{ventes.length > 1 ? "s" : ""}
            </p>
            <FiltresActifs
              filtres={filtres}
              vue={vue}
              fixes={departementImpose ? ["departement"] : []}
            />
          </div>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            {zone?.sousZones && zone.sousZones.options.length > 1 && (
              <SelectSousZone {...zone.sousZones} />
            )}
            <TriVentes defaut={filtres.tri ?? "date"} />
            <BasculeVue filtres={filtres} vue={vue} />
          </div>

          {visibles.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line bg-white p-10 text-center text-muted">
              Aucune vente ne correspond à vos critères.
            </p>
          ) : vue === "tableau" ? (
            <TableauVentes ventes={visibles} />
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visibles.map((v) => (
                <li key={v.id}>
                  <CarteVenteCompacte vente={v} />
                </li>
              ))}
            </ul>
          )}

          <Pagination
            filtres={filtres}
            vue={vue}
            page={page}
            nbPages={nbPages}
          />

          <div className="mt-10 flex flex-col gap-5 rounded-2xl bg-brand-soft px-6 py-7 sm:px-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <p className="font-serif text-xl leading-tight font-bold">
                Adresse, documents et avocat : sur chaque fiche, pour les
                abonnés
              </p>
              <p className="mt-2 text-sm text-muted">
                Les ventes de votre département dès {formatEuros(prixDAppel)}{" "}
                par mois, sans engagement. Les résultats avec la formule
                Investisseur, dès{" "}
                {formatEuros(
                  prixFormule("investisseur", "departement", "mois"),
                )}
                .
              </p>
            </div>
            <Link
              href="/abonnement"
              className="btn-primary shrink-0 px-6 py-3 text-sm"
            >
              Voir les formules
            </Link>
          </div>
        </div>
      </div>
      {zone && <Alentours zone={zone} />}
    </>
  );
}

function BasculeVue({ filtres, vue }: { filtres: FiltresVentes; vue: string }) {
  const options = [
    {
      cle: "liste",
      label: "Liste",
      icone: <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />,
    },
    {
      cle: "tableau",
      label: "Tableau",
      icone: <path d="M4 6h16M4 12h16M4 18h16" />,
    },
  ];
  return (
    <div
      className="inline-flex rounded-md border border-line bg-white p-0.5"
      role="group"
      aria-label="Affichage"
    >
      {options.map((o) => (
        <Link
          key={o.cle}
          href={urlVentes(filtres, { vue: o.cle })}
          scroll={false}
          aria-current={vue === o.cle ? "true" : undefined}
          className={`flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
            vue === o.cle ? "bg-ink text-white" : "text-ink/70 hover:text-ink"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className="size-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden
          >
            {o.icone}
          </svg>
          {o.label}
        </Link>
      ))}
    </div>
  );
}

function TableauVentes({ ventes }: { ventes: Vente[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line/80 bg-white">
      <table className="w-full text-left text-sm md:min-w-[40rem]">
        <thead className="hidden border-b border-line/80 text-xs text-muted md:table-header-group">
          <tr>
            <th className="px-4 py-3 font-medium">Bien</th>
            <th className="px-4 py-3 font-medium">Lieu</th>
            <th className="px-4 py-3 font-medium">Visite</th>
            <th className="px-4 py-3 font-medium">Audience</th>
            <th className="px-4 py-3 text-right font-medium">Mise à prix</th>
          </tr>
        </thead>
        <tbody className="block divide-y divide-line/60 md:table-row-group">
          {ventes.map((v) => (
            // Mobile : ligne compacte (bien et lieu, audience et mise à prix) ; tableau complet dès md
            <tr
              key={v.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 px-4 py-3 transition-colors hover:bg-brand-soft/50 md:table-row md:p-0"
            >
              <td className="font-semibold md:px-4 md:py-3">
                <Link href={`/ventes/${v.slug}`} className="hover:text-brand">
                  {titreCarte(v)}
                </Link>
              </td>
              <td className="row-start-2 text-muted md:px-4 md:py-3 md:whitespace-nowrap">
                {v.ville} ({v.departementCode})
              </td>
              <td className="hidden px-4 py-3 whitespace-nowrap text-muted md:table-cell">
                {v.visites[0] ? formatDate(v.visites[0].date) : "—"}
              </td>
              <td className="col-start-2 row-start-2 self-end text-right text-xs whitespace-nowrap text-muted md:px-4 md:py-3 md:text-left md:text-sm md:text-ink">
                <span className="md:hidden">Audience le </span>
                {formatDate(v.dateVente)}
              </td>
              <td className="col-start-2 row-start-1 text-right font-bold whitespace-nowrap md:px-4 md:py-3">
                {formatPrix(v.miseAPrix)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
