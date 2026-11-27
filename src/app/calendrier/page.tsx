import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { JsonLd } from "@/components/JsonLd";
import { FormulaireAuto } from "@/components/filtres/FormulaireAuto";
import { titreCarte, VenteImage } from "@/components/VenteCard";
import { Icone, icones } from "@/components/vente/Icone";
import { departements, tribunaux } from "@/data/referentiel";
import { formatDateLongue, formatHeure, formatPrix } from "@/lib/format";
import type { SearchParams } from "@/lib/search-params";
import { construireMetadata, filAriane } from "@/lib/seo";
import type { Vente } from "@/lib/types";
import { dateDuJour, getTribunal, getVentesAVenir } from "@/lib/ventes";

export const metadata: Metadata = construireMetadata({
  titre: "Calendrier des audiences de ventes aux enchères immobilières",
  description:
    "Le calendrier des audiences de ventes aux enchères immobilières, jour par jour, par tribunal judiciaire ou par département, avec les mises à prix.",
  chemin: "/calendrier",
});

const joursSemaine = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const deux = (n: number) => String(n).padStart(2, "0");
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? "s" : ""}`;
const un = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
const moisFr = (a: number, m: number) =>
  new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(a, m, 1)),
  );

export default function CalendrierPage({ searchParams }: PageProps<"/calendrier">) {
  return (
    <div className="bg-[#faf8f6]">
      <JsonLd donnees={filAriane([{ label: "Calendrier des audiences" }])} />
      <div className="container-site pt-8 pb-16">
        <nav aria-label="Fil d'Ariane" className="text-xs text-muted">
          <ol className="flex flex-wrap gap-1">
            <li>
              <Link href="/" className="hover:text-brand">
                Accueil
              </Link>
            </li>
            <li className="before:mr-1 before:content-['›']">
              <Link href="/ventes" className="hover:text-brand">
                Ventes à venir
              </Link>
            </li>
            <li className="text-ink before:mr-1 before:text-muted before:content-['›']">Calendrier des audiences</li>
          </ol>
        </nav>
        <h1 className="mt-3 font-serif text-3xl font-bold sm:text-4xl">Calendrier des audiences</h1>
        <p className="mt-2 max-w-3xl text-muted">
          Choisissez un tribunal ou un département : les jours où il y a des ventes passent en orange. Cliquez sur un
          jour pour voir les ventes de l&apos;audience.
        </p>
        <Suspense fallback={<div className="mt-8 h-[36rem] animate-pulse rounded-2xl bg-white" />}>
          <Calendrier searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function Calendrier({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const par = un(sp.par) === "departement" ? "departement" : "tribunal";
  const tribunal = par === "tribunal" ? un(sp.tribunal) : undefined;
  const departement = par === "departement" ? un(sp.departement) : undefined;
  const [ventes, ref] = await Promise.all([getVentesAVenir({ tribunal, departement }), dateDuJour()]);

  // Ventes par jour d'audience
  const parJour = Map.groupBy(ventes, (v) => v.dateVente);
  const jours = [...parJour.keys()];

  // Jour sélectionné : celui de l'URL, sinon aujourd'hui s'il y a audience, sinon la prochaine audience
  const jourChoisi = un(sp.jour) ?? (parJour.has(ref) ? ref : (jours[0] ?? ref));
  const moisParam = un(sp.mois);
  const [a, m] = (moisParam && /^\d{4}-\d{2}$/.test(moisParam) ? moisParam : jourChoisi.slice(0, 7))
    .split("-")
    .map(Number);
  const annee = a;
  const mois = m - 1;

  const zone = tribunal
    ? `TJ de ${getTribunal(tribunal)?.nom ?? tribunal}`
    : departement
      ? (departements.find((d) => d.code === departement)?.nom ?? departement)
      : "Toute la France";

  // URL du calendrier en gardant le filtre courant
  const url = (p: { mois?: string; jour?: string }) => {
    const q = new URLSearchParams();
    if (par === "departement") q.set("par", "departement");
    if (tribunal) q.set("tribunal", tribunal);
    if (departement) q.set("departement", departement);
    if (p.mois) q.set("mois", p.mois);
    if (p.jour) q.set("jour", p.jour);
    const s = q.toString();
    return s ? `/calendrier?${s}` : "/calendrier";
  };
  const decaler = (d: number) => {
    const i = annee * 12 + mois + d;
    return `${Math.floor(i / 12)}-${deux((i % 12) + 1)}`;
  };

  const decalage = (new Date(Date.UTC(annee, mois, 1)).getUTCDay() + 6) % 7;
  const nbJours = new Date(Date.UTC(annee, mois + 1, 0)).getUTCDate();
  const ventesDuJour = parJour.get(jourChoisi) ?? [];
  const parTribunal = Map.groupBy(ventesDuJour, (v) => v.tribunalCode);
  const lienVentesDuJour = `/ventes?date=${jourChoisi}${tribunal ? `&tribunal=${encodeURIComponent(tribunal)}` : ""}${departement ? `&departement=${departement}` : ""}`;

  return (
    <>
      {/* Filtres */}
      <FormulaireAuto action="/calendrier" className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-4">
        <fieldset>
          <legend className="mb-1.5 text-xs font-semibold">Afficher par</legend>
          <div className="inline-flex rounded-md border border-line bg-white p-0.5">
            {(["tribunal", "departement"] as const).map((p) => (
              <label
                key={p}
                className="flex cursor-pointer flex-col items-center rounded px-3 py-1 text-sm leading-tight font-semibold text-ink/70 has-checked:bg-ink has-checked:text-white"
              >
                <input type="radio" name="par" value={p} defaultChecked={par === p} className="sr-only" />
                {p === "tribunal" ? "Tribunal" : "Département"}
                {/* Le filtre porte sur le lieu de la vente */}
                <span className="text-[0.6875rem] font-normal opacity-75">de la vente</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="min-w-64 flex-1 sm:max-w-sm">
          <span className="mb-1.5 block text-xs font-semibold">
            {par === "tribunal" ? "Tribunal judiciaire" : "Département"}
          </span>
          {par === "tribunal" ? (
            <select name="tribunal" defaultValue={tribunal ?? ""} className="field h-10">
              <option value="">Toute la France</option>
              {tribunaux.map((t) => (
                <option key={t.code} value={t.code}>
                  TJ de {t.nom}
                </option>
              ))}
            </select>
          ) : (
            <select name="departement" defaultValue={departement ?? ""} className="field h-10">
              <option value="">Toute la France</option>
              {departements.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.code} - {d.nom}
                </option>
              ))}
            </select>
          )}
        </label>
        <noscript>
          <button type="submit" className="btn-primary h-10">
            Afficher
          </button>
        </noscript>
        <p className="text-sm text-muted sm:ml-auto">
          <strong className="font-semibold text-ink">{zone}</strong> : {pluriel(jours.length, "jour")} d&apos;audience,{" "}
          {pluriel(ventes.length, "vente")}
        </p>
      </FormulaireAuto>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_22rem]">
        {/* Mois */}
        <section
          aria-label="Calendrier du mois"
          className="self-start rounded-2xl border border-line/70 bg-white p-4 sm:p-6"
        >
          <div className="mb-4 flex items-center justify-between">
            <Link
              href={url({ mois: decaler(-1) })}
              scroll={false}
              aria-label="Mois précédent"
              className="grid size-9 place-items-center rounded-md border border-line hover:border-brand hover:text-brand"
            >
              <Icone d={<path d="M15 6l-6 6 6 6" />} />
            </Link>
            <h2 className="text-lg font-bold first-letter:uppercase">{moisFr(annee, mois)}</h2>
            <Link
              href={url({ mois: decaler(1) })}
              scroll={false}
              aria-label="Mois suivant"
              className="grid size-9 place-items-center rounded-md border border-line hover:border-brand hover:text-brand"
            >
              <Icone d={<path d="M9 6l6 6-6 6" />} />
            </Link>
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {joursSemaine.map((j) => (
              <span key={j} className="pb-1 text-center text-xs font-semibold text-muted">
                {j}
              </span>
            ))}
            {Array.from({ length: decalage }, (_, k) => (
              <span key={`v${k}`} />
            ))}
            {Array.from({ length: nbJours }, (_, k) => {
              const iso = `${annee}-${deux(mois + 1)}-${deux(k + 1)}`;
              const n = parJour.get(iso)?.length ?? 0;
              const choisi = iso === jourChoisi;
              const passe = iso < ref;
              const cellule = "flex h-14 flex-col justify-between rounded-lg p-1.5 text-left text-sm sm:h-20 sm:p-2";
              if (n === 0)
                return (
                  <span
                    key={iso}
                    className={`${cellule} border border-line/50 ${passe ? "text-ink/30" : "text-ink/60"} ${iso === ref ? "ring-1 ring-ink/40" : ""}`}
                  >
                    {k + 1}
                  </span>
                );
              return (
                <Link
                  key={iso}
                  href={url({ mois: `${annee}-${deux(mois + 1)}`, jour: iso })}
                  scroll={false}
                  aria-current={choisi ? "date" : undefined}
                  aria-label={`${formatDateLongue(iso)} : ${pluriel(n, "vente")}`}
                  className={`${cellule} font-semibold transition-colors ${
                    choisi ? "bg-brand text-white" : "bg-brand-soft text-brand-dark hover:bg-brand/20"
                  }`}
                >
                  {k + 1}
                  <span className={`text-[10px] font-medium sm:text-xs ${choisi ? "text-white/90" : ""}`}>
                    {pluriel(n, "vente")}
                  </span>
                </Link>
              );
            })}
          </div>
          <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <span aria-hidden className="size-3 rounded-sm bg-brand-soft ring-1 ring-brand/30" />
              Jour d&apos;audience
            </span>
            <span className="flex items-center gap-1.5">
              <span aria-hidden className="size-3 rounded-sm bg-brand" />
              Jour sélectionné
            </span>
          </p>
        </section>

        {/* Ventes du jour */}
        <aside className="space-y-5">
          <section aria-labelledby="jour-titre" className="rounded-2xl border border-line/70 bg-white p-5">
            <h2 id="jour-titre" className="text-lg leading-tight font-bold first-letter:uppercase">
              {jourChoisi === ref ? "Aujourd'hui, " : ""}
              {formatDateLongue(jourChoisi).replace(/ \d{4}$/, "")}
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              {ventesDuJour.length
                ? `${pluriel(ventesDuJour.length, "vente")} · ${pluriel(parTribunal.size, "tribunal")}`.replace(
                    "tribunals",
                    "tribunaux",
                  )
                : "Aucune audience ce jour-là"}
            </p>

            {[...parTribunal].map(([code, liste]) => (
              <BlocTribunal key={code} code={code} ventes={liste} />
            ))}

            {ventesDuJour.length > 0 && (
              <Link href={lienVentesDuJour} className="btn-primary mt-5 w-full">
                Voir {ventesDuJour.length > 1 ? `les ${ventesDuJour.length} ventes` : "la vente"} de ce jour
              </Link>
            )}
          </section>

          <section className="rounded-2xl border border-line/70 bg-white p-5">
            <h2 className="font-bold">Le jour de l&apos;audience</h2>
            <p className="mt-2 text-sm text-muted">
              Les ventes ont lieu à l&apos;audience d&apos;adjudication du juge de l&apos;exécution, au tribunal. Les
              audiences sont publiques : chacun peut y assister, mais seul un avocat peut porter les enchères.
            </p>
            <Link href="/guide" className="mt-2 inline-block text-sm font-semibold text-brand-dark hover:text-brand">
              Comment se passe une audience →
            </Link>
          </section>

          <section className="rounded-2xl bg-brand-soft p-5">
            <h2 className="flex items-center gap-2 font-bold">
              <Icone d={icones.cloche} className="text-brand" />
              Les audiences de votre tribunal, chaque lundi
            </h2>
            <p className="mt-2 text-sm text-ink/70">
              Recevez par e-mail les ventes de la semaine pour le tribunal ou le département de votre choix.
            </p>
            <Link
              href="/mon-compte"
              className="mt-3 flex h-10 items-center justify-center gap-2 rounded-md border border-ink/25 bg-white text-sm font-semibold hover:border-brand hover:text-brand"
            >
              <Icone d={icones.cloche} />
              Créer l&apos;alerte
            </Link>
          </section>
        </aside>
      </div>
    </>
  );
}

function BlocTribunal({ code, ventes }: { code: string; ventes: Vente[] }) {
  const t = getTribunal(code);
  return (
    <div className="mt-4 border-t border-line/70 pt-3">
      <h3 className="flex items-baseline justify-between gap-2 text-sm font-bold">
        {t ? (
          <Link href={`/tribunaux/${t.slug}`} className="hover:text-brand">
            TJ de {t.nom}
          </Link>
        ) : (
          code
        )}
        <span className="text-xs font-semibold text-brand-dark">{pluriel(ventes.length, "vente")}</span>
      </h3>
      <p className="text-xs text-muted">
        à{" "}
        {formatHeure(ventes.map((v) => v.heureVente).sort()[0])}
      </p>
      <ul className="mt-2 space-y-2">
        {ventes.map((v) => (
          <li key={v.id} className="group relative flex items-center gap-3">
            <VenteImage vente={v} className="w-14! shrink-0 rounded-md" />
            <div className="min-w-0 flex-1">
              <Link
                href={`/ventes/${v.slug}`}
                className="line-clamp-2 text-sm leading-snug font-semibold after:absolute after:inset-0 group-hover:text-brand"
              >
                {titreCarte(v)}
              </Link>
              <p className="truncate text-xs text-muted">
                {v.ville} ({v.departementCode})
              </p>
            </div>
            <p className="shrink-0 text-right text-sm font-bold">{formatPrix(v.miseAPrix)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
