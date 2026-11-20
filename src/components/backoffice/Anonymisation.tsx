"use client";

import { Fragment, useState } from "react";

import {
  Badge,
  boutonPrincipal,
  boutonSecondaire,
  carte,
  date,
  Picto,
  pictos,
} from "@/components/backoffice/ui";
import type { DocumentAAnonymiser } from "@/lib/espace-pro";

/** Texte de la page 1 : segments de texte et références aux données détectées (masquables). */
type Segment = string | { donnee: string; texte?: string };

function texteDocument(doc: DocumentAAnonymiser, adresse: string): Segment[][] {
  const v = (id: string) => doc.donnees.find((d) => d.id === id);
  if (doc.libelle === "Procès-verbal descriptif") {
    return [
      [
        "L'an deux mille vingt-six, le quatorze septembre, à la requête de la ",
        v("creancier") ? { donnee: "creancier" } : "société créancière",
        ", société anonyme dont le siège est à Bordeaux, poursuivant la vente,",
      ],
      [
        "Nous, ",
        v("commissaire")
          ? { donnee: "commissaire" }
          : "le commissaire de justice soussigné",
        `, commissaire de justice, nous sommes transporté au ${adresse}, afin de décrire les biens appartenant à `,
        { donnee: "proprietaire" },
        ...(v("naissance")
          ? [", né le ", { donnee: "naissance" } as Segment]
          : []),
        ".",
      ],
      ...(v("occupante")
        ? [
            [
              "Sur place, nous avons rencontré ",
              { donnee: "occupante" },
              ", épouse de ",
              { donnee: "proprietaire", texte: "M. Lefèvre" },
              ", occupante des lieux, qui nous a permis d'accéder au logement et indiqué pouvoir être jointe au ",
              { donnee: "telephone" },
              ".",
            ] as Segment[],
          ]
        : []),
      [
        "La maison, édifiée sur un terrain de 620 m², comprend au rez-de-chaussée une entrée, un séjour de 38 m² ouvrant sur une terrasse, une cuisine aménagée, deux chambres et une salle d'eau…",
      ],
    ];
  }
  return [
    [
      "Cahier des conditions de vente dressé à la requête de ",
      v("creancier") ? { donnee: "creancier" } : "la société créancière",
      ", poursuivant la vente sur saisie immobilière des biens et droits immobiliers appartenant à ",
      { donnee: "proprietaire" },
      ...(v("naissance")
        ? [", né le ", { donnee: "naissance" } as Segment]
        : []),
      ...(v("adresse")
        ? [", demeurant ", { donnee: "adresse" } as Segment]
        : []),
      ".",
    ],
    [
      `Désignation des biens : ${adresse}. La vente aura lieu à l'audience d'adjudication du juge de l'exécution, aux conditions du présent cahier.`,
    ],
  ];
}

/** Anonymisation : liste des documents, aperçu de la page et données détectées à masquer. */
export function Anonymisation({
  documents,
  adresses,
}: {
  documents: DocumentAAnonymiser[];
  /** Adresse et référence du bien par annonce */
  adresses: Record<
    number,
    { adresse: string; ville: string; reference: number }
  >;
}) {
  const [selection, setSelection] = useState(documents[0].id);
  const [page, setPage] = useState(1);
  const [masques, setMasques] = useState<
    Record<string, Record<string, boolean>>
  >(() =>
    Object.fromEntries(
      documents.map((d) => [
        d.id,
        Object.fromEntries(d.donnees.map((x) => [x.id, x.masquee])),
      ]),
    ),
  );
  const [message, setMessage] = useState("");

  const doc = documents.find((d) => d.id === selection)!;
  const bien = adresses[doc.annonceId];
  const etat = masques[doc.id];
  const nbMasquees = doc.donnees.filter((d) => etat[d.id]).length;
  const publie = doc.statut === "publie";
  const aVerifier = documents.filter((d) => d.statut === "a-verifier").length;

  const choisir = (id: string) => {
    setSelection(id);
    setPage(1);
    setMessage("");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside
        className={`${carte} self-start overflow-hidden`}
        aria-label="Documents"
      >
        <div className="flex items-baseline justify-between border-b border-line/70 px-4 py-3">
          <h2 className="font-bold">Documents</h2>
          <span className="text-xs text-muted">{aVerifier} à vérifier</span>
        </div>
        <ul className="divide-y divide-line/70">
          {documents.map((d) => (
            <li key={d.id}>
              <button
                type="button"
                onClick={() => choisir(d.id)}
                aria-current={d.id === selection || undefined}
                className={`block w-full px-4 py-3 text-left transition-colors ${d.id === selection ? "bg-surface" : "hover:bg-[#faf8f6]"}`}
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="text-sm font-semibold">{d.libelle}</span>
                  {d.statut === "a-verifier" ? (
                    <Badge ton="noir">À vérifier</Badge>
                  ) : (
                    <Badge>Publié</Badge>
                  )}
                </span>
                <span className="mt-0.5 block text-xs text-muted">
                  {d.bien} · {adresses[d.annonceId].ville} ·{" "}
                  {d.statut === "a-verifier"
                    ? `${d.donnees.length} données détectées`
                    : `anonymisé le ${date(d.publieLe!)}`}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <section className={`${carte} p-5`} aria-labelledby="doc-titre">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="doc-titre" className="text-lg font-bold">
              {doc.libelle}
            </h2>
            <p className="text-xs text-muted">
              {doc.bien} · {bien.adresse}, {bien.ville} · Réf. {bien.reference}
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              aria-label="Page précédente"
              className="grid size-8 place-items-center rounded-md border border-line disabled:opacity-40"
            >
              <Picto d={pictos.precedent} />
            </button>
            <span className="font-medium">
              Page {page} sur {doc.pages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(doc.pages, p + 1))}
              disabled={page === doc.pages}
              aria-label="Page suivante"
              className="grid size-8 place-items-center rounded-md border border-line disabled:opacity-40"
            >
              <Picto d={pictos.suivant} />
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-5 xl:grid-cols-[minmax(0,1fr)_17rem]">
          {/* Aperçu de la page */}
          <div className="rounded-lg bg-surface p-4 sm:p-6">
            <div className="mx-auto max-w-lg bg-white px-6 py-7 font-serif text-[0.8rem] leading-relaxed text-ink shadow-sm sm:px-8">
              {page === 1 ? (
                <>
                  <p className="mb-4 text-center font-bold">{doc.libelle}</p>
                  {texteDocument(doc, `${bien.adresse}, ${bien.ville}`).map(
                    (paragraphe, i) => (
                      <p key={i} className="mb-3">
                        {paragraphe.map((s, j) => {
                          if (typeof s === "string")
                            return <Fragment key={j}>{s}</Fragment>;
                          const d = doc.donnees.find((x) => x.id === s.donnee);
                          if (!d) return null;
                          const texte = s.texte ?? d.valeur;
                          return etat[d.id] ? (
                            <span
                              key={j}
                              className="rounded-[1px] bg-ink text-transparent select-none"
                              aria-label="donnée masquée"
                            >
                              {texte}
                            </span>
                          ) : (
                            <mark
                              key={j}
                              className="rounded-sm bg-brand-soft px-0.5 text-ink"
                            >
                              {texte}
                            </mark>
                          );
                        })}
                      </p>
                    ),
                  )}
                </>
              ) : (
                <div aria-label={`Page ${page}`} className="space-y-2.5 py-2">
                  {Array.from({ length: 14 }, (_, i) => (
                    <div
                      key={i}
                      className="h-2 rounded bg-surface"
                      style={{ width: `${70 + ((i * 37) % 30)}%` }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Données détectées */}
          <div>
            <div className="flex items-baseline justify-between">
              <h3 className="text-sm font-bold">Données détectées</h3>
              <span className="text-xs text-muted">
                {nbMasquees} masquées sur {doc.donnees.length}
              </span>
            </div>
            <ul className="mt-3 divide-y divide-line/70 border-y border-line/70">
              {doc.donnees.map((d) => (
                <li key={d.id}>
                  <label className="flex cursor-pointer items-start gap-2.5 py-2.5">
                    <input
                      type="checkbox"
                      checked={etat[d.id]}
                      disabled={publie}
                      onChange={(e) =>
                        setMasques((m) => ({
                          ...m,
                          [doc.id]: { ...m[doc.id], [d.id]: e.target.checked },
                        }))
                      }
                      className="mt-0.5 size-4 accent-ink"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">
                        {d.categorie}
                      </span>
                      <span className="block text-xs text-muted">
                        {d.valeur}
                        {d.occurrences > 1 && ` · ${d.occurrences} fois`}
                      </span>
                    </span>
                    <span className="text-xs text-muted">
                      {etat[d.id] ? "Masqué" : "Visible"}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
            {!publie && (
              <button
                type="button"
                className={`${boutonSecondaire} mt-3 w-full`}
              >
                <Picto d={pictos.plus} />
                Masquer une autre zone
              </button>
            )}
            <p className="mt-3 flex gap-2 rounded-lg bg-surface p-3 text-xs text-ink/75">
              <Picto d={pictos.info} className="mt-0.5 size-3.5" />
              <span>
                La détection peut oublier une donnée : relisez les {doc.pages}{" "}
                pages avant de publier. L&apos;adresse du bien reste visible,
                elle figure déjà dans l&apos;annonce.
              </span>
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-line/70 pt-5">
          {message && (
            <p role="status" className="mr-auto text-sm text-emerald-700">
              {message}
            </p>
          )}
          {publie ? (
            <p className="mr-auto text-sm text-muted">
              Publié sur l&apos;annonce le {date(doc.publieLe!)}.
            </p>
          ) : (
            <>
              {/* TODO : enregistrer et publier via l'API */}
              <button
                type="button"
                onClick={() => setMessage("Brouillon enregistré.")}
                className={boutonSecondaire}
              >
                Enregistrer le brouillon
              </button>
              <button
                type="button"
                onClick={() =>
                  setMessage("Document validé : il sera publié sur l'annonce.")
                }
                className={boutonPrincipal}
              >
                Valider et publier sur l&apos;annonce
              </button>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
