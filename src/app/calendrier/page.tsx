import type { Metadata } from "next";
import Link from "next/link";

import { AlerteAudiences } from "@/components/AlerteAudiences";
import { JoursRestants } from "@/components/JoursRestants";
import { PageHeading } from "@/components/PageHeading";
import { VenteImage } from "@/components/VenteCard";
import { formatDateLongue, formatPrix, formatSurface } from "@/lib/format";
import type { Vente } from "@/lib/types";
import { construireMetadata } from "@/lib/seo";
import { getTribunal, getVentesAVenir } from "@/lib/ventes";

export const metadata: Metadata = construireMetadata({
  titre: "Calendrier des ventes aux enchères par tribunal judiciaire",
  description:
    "Le calendrier des audiences de ventes aux enchères immobilières, jour par jour et par tribunal judiciaire, avec les mises à prix.",
  chemin: "/calendrier",
});

/** "2026-11-19" -> { jourLong: "jeudi", numero: "19", moisCourt: "nov", moisAnnee: "novembre 2026" } */
function partiesDate(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("fr-FR", { ...o, timeZone: "UTC" }).format(d);
  return {
    jourLong: fmt({ weekday: "long" }),
    numero: fmt({ day: "numeric" }),
    moisCourt: fmt({ month: "short" }).replace(".", ""),
    moisAnnee: fmt({ month: "long", year: "numeric" }),
  };
}

const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? "s" : ""}`;

const joursSemaine = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const deuxChiffres = (n: number) => String(n).padStart(2, "0");
const nbVentes = (parTribunal: Map<string, Vente[]>) => [...parTribunal.values()].reduce((t, l) => t + l.length, 0);

/** Mois (semaines du lundi au dimanche) : les jours d'audience ressortent en orange et renvoient au détail. */
function GrilleMois({
  annee,
  mois,
  parDate,
}: {
  annee: number;
  mois: number;
  parDate: Map<string, Map<string, Vente[]>>;
}) {
  const decalage = (new Date(Date.UTC(annee, mois, 1)).getUTCDay() + 6) % 7;
  const nbJours = new Date(Date.UTC(annee, mois + 1, 0)).getUTCDate();
  const titre = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(annee, mois, 1)),
  );

  return (
    <div>
      <h3 className="mb-5 text-xl font-bold first-letter:uppercase">{titre}</h3>
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {joursSemaine.map((j) => (
          <span
            key={j}
            className="pb-1 text-center font-display text-xs font-semibold tracking-wider text-muted uppercase"
          >
            {j}
          </span>
        ))}
        {Array.from({ length: decalage }, (_, k) => (
          <span key={`vide-${k}`} />
        ))}
        {Array.from({ length: nbJours }, (_, k) => {
          const jour = k + 1;
          const iso = `${annee}-${deuxChiffres(mois + 1)}-${deuxChiffres(jour)}`;
          const parTribunal = parDate.get(iso);
          const weekEnd = (decalage + k) % 7 >= 5;
          if (!parTribunal)
            return (
              <span
                key={iso}
                className={`flex aspect-square items-center justify-center rounded-xl text-sm ${weekEnd ? "bg-surface/40 text-muted/60" : "bg-surface/80 text-ink/60"}`}
              >
                {jour}
              </span>
            );
          const n = nbVentes(parTribunal);
          return (
            <a
              key={iso}
              href={`#audience-${iso}`}
              title={`${formatDateLongue(iso)} : ${pluriel(n, "vente")}`}
              className="flex aspect-square flex-col items-center justify-center rounded-xl bg-gradient-to-br from-brand-light to-brand text-white shadow-[0_10px_24px_-10px_rgb(239_125_0/0.7)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-10px_rgb(239_125_0/0.8)]"
            >
              <span className="font-display text-base font-bold sm:text-lg">{jour}</span>
              <span className="hidden text-[10px] leading-none text-white/85 sm:block">{pluriel(n, "vente")}</span>
            </a>
          );
        })}
      </div>
    </div>
  );
}

export default async function CalendrierPage() {
  const ventes = await getVentesAVenir();

  // Regroupement par date d'audience puis par tribunal
  const parDate = new Map<string, Map<string, Vente[]>>();
  for (const v of ventes) {
    const parTribunal = parDate.get(v.dateVente) ?? new Map<string, Vente[]>();
    parTribunal.set(v.tribunalCode, [...(parTribunal.get(v.tribunalCode) ?? []), v]);
    parDate.set(v.dateVente, parTribunal);
  }
  const dates = [...parDate];

  // Mois couverts, du premier au dernier jour d'audience
  const mois: { annee: number; mois: number }[] = [];
  if (dates.length) {
    const [a0, m0] = dates[0][0].split("-").map(Number);
    const [a1, m1] = dates[dates.length - 1][0].split("-").map(Number);
    for (let i = a0 * 12 + m0 - 1; i <= a1 * 12 + m1 - 1; i++) mois.push({ annee: Math.floor(i / 12), mois: i % 12 });
  }

  return (
    <>
      <PageHeading
        titre="Calendrier des ventes"
        sousTitre="Par date d'audience et tribunal judiciaire"
        miettes={[{ label: "Calendrier" }]}
      />

      <div className="bg-gradient-to-b from-brand-soft via-white to-white">
        <div className="container-site py-12">
          {dates.length === 0 ? (
            <p className="rounded-2xl bg-white p-10 text-center text-muted ring-1 ring-line/60">
              Aucune audience programmée pour le moment.
            </p>
          ) : (
            <>
              {/* Agenda : calendrier + prochaines audiences */}
              <section aria-labelledby="agenda" className="mb-20">
                <div className="mb-8 max-w-2xl">
                  <p className="mb-2 font-display text-sm font-semibold tracking-widest text-brand uppercase">
                    Agenda des audiences
                  </p>
                  <h2 id="agenda" className="section-title">
                    Les prochaines ventes, jour par jour
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.6fr_1fr]">
                  <div className="space-y-10 rounded-2xl bg-white p-5 shadow-[0_8px_24px_-16px_rgb(0_0_0/0.25)] ring-1 ring-line/60 sm:p-7">
                    {mois.map((m) => (
                      <GrilleMois key={`${m.annee}-${m.mois}`} {...m} parDate={parDate} />
                    ))}
                  </div>

                  <AlerteAudiences />
                </div>
              </section>

              {/* Audiences, jour par jour */}
              <ol className="space-y-14">
                {dates.map(([date, parTribunal]) => {
                  const { jourLong, numero, moisAnnee } = partiesDate(date);
                  return (
                    <li key={date} id={`audience-${date}`} className="scroll-mt-24">
                      <div className="relative mb-6 flex items-end gap-4 border-b border-line pb-4">
                        <h2 className="flex items-end gap-4">
                          <span className="sr-only first-letter:uppercase">{formatDateLongue(date)}</span>
                          <span aria-hidden className="font-display text-5xl leading-[0.85] font-bold text-brand">
                            {numero}
                          </span>
                          <span aria-hidden className="leading-tight">
                            <span className="block font-display text-xs font-semibold tracking-widest text-muted uppercase">
                              {jourLong}
                            </span>
                            <span className="block text-lg font-bold">{moisAnnee}</span>
                          </span>
                        </h2>
                        <JoursRestants
                          date={date}
                          className="mb-0.5 ml-auto rounded-full! px-2.5! py-1! font-display"
                        />
                        <span aria-hidden className="absolute -bottom-px left-0 h-0.5 w-14 rounded-full bg-brand" />
                      </div>

                      <div className="grid gap-5 lg:grid-cols-2">
                        {[...parTribunal].map(([code, liste]) => (
                          <section
                            key={code}
                            className="overflow-hidden rounded-2xl bg-white shadow-[0_8px_24px_-16px_rgb(0_0_0/0.25)] ring-1 ring-line/60"
                          >
                            <header className="flex items-center gap-3 border-b border-line/70 px-5 py-4">
                              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                                <svg
                                  viewBox="0 0 24 24"
                                  className="size-4.5"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden
                                >
                                  <path d="M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-6 10 6z" />
                                </svg>
                              </span>
                              <h3 className="flex-1 font-bold">TJ de {getTribunal(code)?.nom ?? code}</h3>
                              <span className="rounded-full bg-surface px-2.5 py-1 text-xs text-muted">
                                {pluriel(liste.length, "vente")}
                              </span>
                            </header>

                            <ul className="divide-y divide-line/70">
                              {liste.map((v) => (
                                <li
                                  key={v.id}
                                  className="group relative flex items-center gap-4 px-5 py-3 transition-colors hover:bg-brand-soft/60"
                                >
                                  <VenteImage vente={v} className="w-20! shrink-0 rounded-lg" />
                                  <div className="min-w-0 flex-1">
                                    <p className="text-xs text-muted">
                                      {v.type} · {v.heureVente.replace(":", "h")}
                                    </p>
                                    {/* Lien étiré : toute la ligne est cliquable */}
                                    <Link
                                      href={`/ventes/${v.slug}`}
                                      className="block truncate text-sm font-semibold after:absolute after:inset-0 group-hover:text-brand"
                                    >
                                      {v.titre}
                                    </Link>
                                    <p className="truncate text-xs text-muted">
                                      {[v.ville, v.surface && formatSurface(v.surface)].filter(Boolean).join(" · ")}
                                    </p>
                                  </div>
                                  <div className="shrink-0 text-right">
                                    <p className="text-[11px] text-muted">Mise à prix</p>
                                    <p className="font-display font-bold text-brand">{formatPrix(v.miseAPrix)}</p>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </section>
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </>
          )}
        </div>
      </div>
    </>
  );
}
