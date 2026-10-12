import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { PageHeading } from "@/components/PageHeading";
import { titreComplet } from "@/components/VenteCard";
import { formatDate, formatPrix } from "@/lib/format";
import { construireMetadata } from "@/lib/seo";
import { getDepartement, getTribunal, getVentesAdjugees } from "@/lib/ventes";

export const metadata: Metadata = construireMetadata({
  titre: "Résultats des ventes aux enchères immobilières",
  description:
    "Les derniers résultats des ventes aux enchères immobilières judiciaires : prix d'adjudication, mise à prix et écart, par tribunal et par département.",
  chemin: "/resultats",
});

export default function ResultatsPage({ searchParams }: PageProps<"/resultats">) {
  return (
    <>
      <PageHeading titre="Résultats des ventes" sousTitre="Les derniers biens adjugés" miettes={[{ label: "Résultats des ventes" }]} />
      <Suspense fallback={<div className="container-site py-10"><div className="h-64 animate-pulse rounded-lg bg-surface" /></div>}>
        <TableauResultats searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function TableauResultats({ searchParams }: Pick<PageProps<"/resultats">, "searchParams">) {
  const brut = (await searchParams).departement;
  const departement = getDepartement(Array.isArray(brut) ? brut[0] : (brut ?? ""));
  const ventes = await getVentesAdjugees({ departement: departement?.code });
  return (
    <>
      <div className="container-site py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-xl font-bold">
            {ventes.length} vente{ventes.length > 1 ? "s" : ""} adjugée{ventes.length > 1 ? "s" : ""}
            {departement && ` · ${departement.nom}`}
          </h2>
          {departement && (
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/resultats"
                aria-label={`Retirer le filtre ${departement.nom}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft py-1 pr-2 pl-3 font-display text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
              >
                {departement.code} {departement.nom} <span aria-hidden>×</span>
              </Link>
              <Link href={`/departements/${departement.slug}`} className="text-sm font-semibold text-brand hover:underline">
                Ventes à venir →
              </Link>
            </div>
          )}
        </div>
        {ventes.length === 0 ? (
          <p className="rounded-lg border border-dashed border-line p-10 text-center text-muted">
            Aucun résultat de vente enregistré{departement ? ` pour ${departement.nom}` : ""}.
          </p>
        ) : (
        <div className="overflow-x-auto rounded-lg border border-line">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-xs uppercase">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Bien</th>
                <th className="p-3">Tribunal</th>
                <th className="p-3 text-right">Mise à prix</th>
                <th className="p-3 text-right">Adjudication</th>
                <th className="p-3 text-right">Écart</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {ventes.map((v) => {
                const ecart = ((v.prixAdjudication! - v.miseAPrix) / v.miseAPrix) * 100;
                return (
                  <tr key={v.id} className="hover:bg-brand-soft">
                    <td className="p-3 whitespace-nowrap">{formatDate(v.dateVente)}</td>
                    <td className="p-3">
                      <Link href={`/ventes/${v.slug}`} className="font-semibold hover:text-brand">
                        {titreComplet(v)}
                      </Link>
                    </td>
                    <td className="p-3 whitespace-nowrap">TJ de {getTribunal(v.tribunalCode)?.nom}</td>
                    <td className="p-3 text-right whitespace-nowrap">{formatPrix(v.miseAPrix)}</td>
                    <td className="p-3 text-right font-bold whitespace-nowrap text-brand">{formatPrix(v.prixAdjudication!)}</td>
                    <td className="p-3 text-right whitespace-nowrap">+{ecart.toFixed(0)} %</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        )}
      </div>
    </>
  );
}
