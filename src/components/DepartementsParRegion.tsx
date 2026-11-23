"use client";

import Link from "next/link";
import { useCallback, useDeferredValue, useRef, useState } from "react";

import { CarteFrance, teinte, teinteRegion } from "@/components/CarteFrance";
import { departements, departementsParRegion } from "@/data/referentiel";
import { formatDate, formatPrix } from "@/lib/format";

export type ResultatVente = {
  slug: string;
  titre: string;
  ville: string;
  dateVente: string;
  miseAPrix: number;
  prixAdjudication: number;
};

type Props = {
  ventesParDepartement: Record<string, number>;
  /** Ventes adjugées par département, de la plus récente à la plus ancienne */
  resultatsParDepartement: Record<string, ResultatVente[]>;
};

const normaliser = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const regionDe = (code: string) => departementsParRegion.find((g) => g.departements.some((d) => d.code === code))?.region;

/** Ventes par département : carte interactive + panneau région / fiche département. */
export function DepartementsParRegion({ ventesParDepartement, resultatsParDepartement }: Props) {
  const total = (codes: { code: string }[]) => codes.reduce((n, d) => n + (ventesParDepartement[d.code] ?? 0), 0);

  // Région ouverte par défaut : celle qui a le plus de ventes
  const [region, setRegion] = useState(
    () => [...departementsParRegion].sort((a, b) => total(b.departements) - total(a.departements))[0].region,
  );
  const [codeZoome, setCodeZoome] = useState<string | null>(null);
  const [recherche, setRecherche] = useState("");
  const [survole, setSurvole] = useState<string>();
  const q = normaliser(useDeferredValue(recherche));
  const panneau = useRef<HTMLDivElement>(null);

  const choisirDepartement = useCallback((code: string | null) => {
    setCodeZoome(code);
    setSurvole(undefined);
    const r = code && regionDe(code);
    if (r) {
      setRegion(r);
      setRecherche("");
    }
    // Sur mobile, la fiche s'affiche sous la carte : on l'amène à l'écran (après le début du zoom)
    if (code && window.matchMedia("(max-width: 1023px)").matches) {
      setTimeout(() => {
        const el = panneau.current;
        if (!el) return;
        const haut = el.getBoundingClientRect().top;
        if (haut > 80 && haut < window.innerHeight * 0.5) return;
        const doux = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        el.scrollIntoView({ behavior: doux ? "smooth" : "auto", block: "start" });
      }, 350);
    }
  }, []);

  const groupe = departementsParRegion.find((g) => g.region === region)!;
  const liste = q
    ? departementsParRegion
        .flatMap((g) => g.departements.map((d) => ({ ...d, region: g.region })))
        .filter((d) => normaliser(`${d.code} ${d.nom} ${d.region}`).includes(q))
    : groupe.departements;

  return (
    <section id="departements" className="relative scroll-mt-24 bg-gradient-to-b from-white via-surface to-white py-20">
      <div className="container-site">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-2 font-display text-sm font-semibold tracking-widest text-brand uppercase">
            Partout en France
          </p>
          <h2 className="section-title">Ventes par département</h2>
          <p className="mt-3 text-muted">
            Choisissez un département sur la carte ou dans la liste pour voir ses ventes à venir et les résultats des ventes passées.
          </p>
        </div>

        <div className="reveal grid items-center gap-8 rounded-3xl border border-line/70 bg-white p-4 shadow-[0_8px_24px_-16px_rgb(0_0_0/0.2)] sm:gap-10 sm:p-8 lg:grid-cols-[minmax(0,420px)_1fr] lg:gap-12">
          {/* Carte */}
          <div className="-mx-2 w-[calc(100%+1rem)] sm:mx-auto sm:w-full sm:max-w-[420px]">
            <CarteFrance
              ventesParDepartement={ventesParDepartement}
              codesActifs={q ? liste.map((d) => d.code) : groupe.departements.map((d) => d.code)}
              codeSurvole={survole}
              codeZoome={codeZoome}
              onZoom={choisirDepartement}
            />
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted">
              {[
                { n: 0, label: "Aucune" },
                { n: 1, label: "1" },
                { n: 2, label: "2-3" },
                { n: 4, label: "4 et +" },
              ].map((l) => (
                <span key={l.n} className="flex items-center gap-1.5">
                  <span className="size-3 rounded-sm" style={{ background: teinte(l.n) }} />
                  {l.label}
                </span>
              ))}
              <span className="flex items-center gap-1.5">
                <span className="size-3 rounded-sm" style={{ background: teinteRegion }} />
                Région sélectionnée
              </span>
              <span className="w-full text-center text-[10px] text-muted/70">
                Ventes à venir · Fond de carte : IGN – Admin Express
              </span>
            </div>
          </div>

          {/* Panneau : fiche du département sélectionné, ou région / recherche */}
          <div ref={panneau} className="min-w-0 scroll-mt-20 self-stretch lg:py-2">
            {codeZoome ? (
              <FicheDepartement
                code={codeZoome}
                aVenir={ventesParDepartement[codeZoome] ?? 0}
                resultats={resultatsParDepartement[codeZoome] ?? []}
                onRetour={() => choisirDepartement(null)}
              />
            ) : (
              <>
                <label className="relative block">
                  <span className="sr-only">Rechercher un département</span>
                  <svg
                    viewBox="0 0 24 24"
                    className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="M20 20l-3.5-3.5" />
                  </svg>
                  <input
                    type="search"
                    value={recherche}
                    onChange={(e) => setRecherche(e.target.value)}
                    placeholder="Nom ou numéro de département…"
                    className="w-full rounded-full border border-line bg-white py-3 pr-5 pl-12 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/15"
                  />
                </label>

                {!q && (
                  <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Régions">
                    {departementsParRegion.map((g) => (
                      <li key={g.region}>
                        <button
                          type="button"
                          onClick={() => setRegion(g.region)}
                          aria-pressed={g.region === region}
                          className={`rounded-full px-3 py-2 font-display text-xs font-semibold sm:py-1.5 transition-colors ${
                            g.region === region
                              ? "bg-brand text-white"
                              : "bg-surface text-ink hover:bg-brand-soft hover:text-brand"
                          }`}
                        >
                          {g.region}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-6 border-t border-line/70 pt-5">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <h3 className="font-bold">{q ? `Résultats pour « ${recherche} »` : region}</h3>
                    {!q && total(groupe.departements) > 0 && (
                      <Link
                        href={`/ventes?region=${encodeURIComponent(region)}`}
                        className="shrink-0 font-display text-sm font-semibold text-brand hover:underline"
                      >
                        {total(groupe.departements)} vente{total(groupe.departements) > 1 ? "s" : ""} →
                      </Link>
                    )}
                  </div>

                  {liste.length === 0 ? (
                    <p className="text-sm text-muted">Aucun département ne correspond.</p>
                  ) : (
                    <ul className="-mx-2 grid max-h-80 gap-x-4 overflow-y-auto sm:max-h-64 sm:grid-cols-2">
                      {liste.map((d) => {
                        const n = ventesParDepartement[d.code] ?? 0;
                        return (
                          <li key={d.code}>
                            <button
                              type="button"
                              onClick={() => choisirDepartement(d.code)}
                              onPointerEnter={() => setSurvole(d.code)}
                              onPointerLeave={() => setSurvole(undefined)}
                              onFocus={() => setSurvole(d.code)}
                              onBlur={() => setSurvole(undefined)}
                              className="group flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left text-sm transition-colors hover:bg-brand-soft sm:py-1.5"
                            >
                              <span className="w-9 shrink-0 rounded-md bg-surface py-0.5 text-center font-display text-xs font-semibold text-muted transition-colors group-hover:bg-brand group-hover:text-white">
                                {d.code}
                              </span>
                              <span className="flex-1 truncate transition-colors group-hover:text-brand">{d.nom}</span>
                              {n > 0 && <span className="font-display text-xs font-semibold text-brand">{n}</span>}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function FicheDepartement({
  code,
  aVenir,
  resultats,
  onRetour,
}: {
  code: string;
  aVenir: number;
  resultats: ResultatVente[];
  onRetour: () => void;
}) {
  const dep = departements.find((d) => d.code === code)!;
  const prixMoyen = resultats.length
    ? Math.round(resultats.reduce((s, r) => s + r.prixAdjudication, 0) / resultats.length)
    : undefined;

  return (
    <div className="flex h-full flex-col" aria-live="polite">
      <button
        type="button"
        onClick={onRetour}
        className="mb-5 inline-flex items-center gap-1.5 self-start text-sm text-muted transition-colors hover:text-brand"
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
          <path d="M15 5l-7 7 7 7" />
        </svg>
        {regionDe(code)}
      </button>

      <div className="flex items-center gap-3">
        <span className="rounded-lg bg-brand px-2.5 py-1.5 font-display text-sm font-bold text-white">{dep.code}</span>
        <h3 className="font-serif text-2xl font-bold">{dep.nom}</h3>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
        {[
          { label: "À venir", valeur: String(aVenir) },
          { label: "Adjugées", valeur: String(resultats.length) },
          { label: "Prix moyen adjugé", valeur: prixMoyen ? formatPrix(prixMoyen) : "—" },
        ].map((s) => (
          // Sur mobile, le prix moyen prend toute la largeur pour ne pas être tronqué
          <div key={s.label} className="rounded-xl bg-surface px-3 py-3 last:col-span-2 sm:last:col-span-1">
            <dt className="text-xs text-muted">{s.label}</dt>
            <dd className="mt-1 truncate font-display text-lg font-bold">{s.valeur}</dd>
          </div>
        ))}
      </dl>

      <h4 className="mt-6 mb-2 text-sm font-bold">Derniers résultats</h4>
      {resultats.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-4 py-5 text-center text-sm text-muted">
          Aucun résultat de vente enregistré pour ce département.
        </p>
      ) : (
        <ul className="divide-y divide-line/70">
          {resultats.slice(0, 3).map((r) => {
            const ecart = Math.round(((r.prixAdjudication - r.miseAPrix) / r.miseAPrix) * 100);
            return (
              <li key={r.slug}>
                <Link
                  href={`/ventes/${r.slug}`}
                  className="group -mx-2 flex items-center gap-4 rounded-lg px-2 py-2.5 transition-colors hover:bg-brand-soft/60"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold group-hover:text-brand">{r.titre}</p>
                    <p className="text-xs text-muted">
                      {r.ville} · {formatDate(r.dateVente)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-display text-sm font-bold text-brand">{formatPrix(r.prixAdjudication)}</p>
                    <p className="text-xs text-muted">
                      Mise à prix {formatPrix(r.miseAPrix)}
                      {ecart > 0 && <span className="ml-1 font-semibold text-ink">+{ecart} %</span>}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {/* Actions : côte à côte quand le panneau est assez large (empilées sur mobile et entre lg et xl,
          où la carte réduit la largeur du panneau) */}
      <div className="mt-auto grid gap-3 pt-6 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <Link href={`/departements/${dep.slug}`} className="btn-primary rounded-full px-4 py-3 whitespace-nowrap">
          Voir les ventes à venir
          <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">{aVenir}</span>
        </Link>
        <Link href={`/resultats?departement=${dep.code}`} className="btn-outline rounded-full px-4 py-3 whitespace-nowrap">
          Voir les ventes passées
          <span className="rounded-full bg-brand/10 px-2 py-0.5 text-xs">{resultats.length}</span>
        </Link>
      </div>
    </div>
  );
}
