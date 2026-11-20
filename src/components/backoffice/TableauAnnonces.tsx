"use client";

import Link from "next/link";
import { useState } from "react";

import { Badge, Picto, pictos, Vignette } from "@/components/backoffice/ui";

export type LigneAnnonce = {
  id: number;
  titre: string;
  adresse: string;
  reference: number;
  statut: "a-venir" | "passee";
  libelleStatut: string;
  tonStatut: "bleu" | "gris" | "vert";
  visible: boolean;
  audience: string;
  tribunal: string;
  miseAPrix: string;
  vues: string;
  clics: string;
  contenu: string;
  /** Résultat à saisir (audience passée sans résultat) */
  resultatASaisir: boolean;
};

type Filtre = "toutes" | "a-venir" | "passees" | "non-visibles";

const enTete = "px-3 py-3 text-left text-xs font-semibold text-ink/70";

/** Tableau « Mes annonces » avec filtres (toutes, à venir, passées, non visibles sur Vench). */
export function TableauAnnonces({
  lignes,
  titre,
}: {
  lignes: LigneAnnonce[];
  titre: React.ReactNode;
}) {
  const [filtre, setFiltre] = useState<Filtre>("toutes");
  const filtres: [Filtre, string, number][] = [
    ["toutes", "Toutes", lignes.length],
    ["a-venir", "À venir", lignes.filter((l) => l.statut === "a-venir").length],
    ["passees", "Passées", lignes.filter((l) => l.statut === "passee").length],
    [
      "non-visibles",
      "Non visibles sur Vench",
      lignes.filter((l) => !l.visible).length,
    ],
  ];
  const affichees = lignes.filter((l) =>
    filtre === "a-venir"
      ? l.statut === "a-venir"
      : filtre === "passees"
        ? l.statut === "passee"
        : filtre === "non-visibles"
          ? !l.visible
          : true,
  );

  return (
    <section className="rounded-2xl border border-line/70 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        {titre}
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filtrer les annonces"
        >
          {filtres.map(([id, label, n]) => (
            <button
              key={id}
              type="button"
              aria-pressed={filtre === id}
              onClick={() => setFiltre(id)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                filtre === id
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-white text-ink/80 hover:border-ink/40"
              }`}
            >
              {label} ({n})
            </button>
          ))}
        </div>
      </div>

      <div className="relative overflow-x-auto border-t border-line/70">
        <table className="w-full min-w-[68rem] text-sm">
          <thead className="bg-[#faf8f6]">
            <tr>
              <th scope="col" className={`${enTete} pl-5`}>
                Bien
              </th>
              <th scope="col" className={enTete}>
                Statut
              </th>
              <th scope="col" className={enTete}>
                Visible sur Vench
              </th>
              <th scope="col" className={enTete}>
                Audience
              </th>
              <th scope="col" className={`${enTete} text-right`}>
                Mise à prix
              </th>
              <th scope="col" className={`${enTete} text-right`}>
                Vues (30 j)
              </th>
              <th scope="col" className={`${enTete} text-right`}>
                Clics (30 j)
              </th>
              <th scope="col" className={enTete}>
                Contenu
              </th>
              <th scope="col" className={enTete}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/70">
            {affichees.map((l) => (
              <tr key={l.id} className="align-middle">
                <td className="py-4 pr-3 pl-5">
                  <Link
                    href={`/espace-professionnel/annonces/${l.id}`}
                    className="group flex items-center gap-3"
                  >
                    <Vignette />
                    <span className="min-w-0">
                      <span className="block font-semibold whitespace-nowrap group-hover:text-brand">
                        {l.titre}
                      </span>
                      <span className="block text-xs text-muted">
                        {l.adresse} · Réf. {l.reference}
                      </span>
                    </span>
                  </Link>
                </td>
                <td className="px-3 py-4">
                  <Badge ton={l.tonStatut}>{l.libelleStatut}</Badge>
                </td>
                <td className="px-3 py-4">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <Picto
                      d={l.visible ? pictos.oeil : pictos.oeilBarre}
                      className="size-3.5"
                    />
                    {l.visible ? "Oui" : "Non"}
                  </span>
                  <span className="block text-xs text-muted">
                    {l.visible ? "Mise en valeur payée" : "Non mise en valeur"}
                  </span>
                  {!l.visible && (
                    <Link
                      href="/abonnement"
                      className="mt-1.5 inline-flex items-center gap-1 rounded-md whitespace-nowrap bg-brand px-2.5 py-1 text-xs font-semibold text-white hover:bg-brand-dark"
                    >
                      <Picto d={pictos.etoile} className="size-3.5" />
                      Mettre en valeur
                    </Link>
                  )}
                </td>
                <td className="px-3 py-4 whitespace-nowrap">
                  {l.audience}
                  <span className="block text-xs text-muted">{l.tribunal}</span>
                </td>
                <td className="px-3 py-4 text-right font-semibold whitespace-nowrap">
                  {l.miseAPrix}
                </td>
                <td className="px-3 py-4 text-right tabular-nums">{l.vues}</td>
                <td className="px-3 py-4 text-right tabular-nums">{l.clics}</td>
                <td className="px-3 py-4 text-xs whitespace-nowrap text-muted">
                  {l.contenu}
                </td>
                <td className="py-4 pr-5 pl-3 text-right whitespace-nowrap">
                  {l.resultatASaisir ? (
                    <Link
                      href={`/espace-professionnel/annonces/${l.id}/resultat`}
                      className="inline-flex rounded-md bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-dark"
                    >
                      Saisir le résultat
                    </Link>
                  ) : (
                    <Link
                      href={`/espace-professionnel/annonces/${l.id}`}
                      className="text-xs font-semibold text-brand-dark hover:text-brand"
                    >
                      Gérer
                    </Link>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {affichees.length === 0 && (
          <p className="p-8 text-center text-sm text-muted">
            Aucune annonce dans ce filtre.
          </p>
        )}
      </div>
    </section>
  );
}
