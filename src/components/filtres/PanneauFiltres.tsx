"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";

import { statutsResultat } from "@/components/filtres/FiltresActifs";
import {
  departements,
  departementsParRegion,
  regions,
  tribunaux,
  typesDeBien,
} from "@/data/referentiel";
import { urlVentes } from "@/lib/search-params";
import { nomRegion } from "@/lib/territoires";
import type { FiltresVentes } from "@/lib/ventes";

export const ID_FORMULAIRE = "filtres-ventes";

const nombre = new Intl.NumberFormat("fr-FR");
const TYPES_VISIBLES = 5;

const titreBloc = "mb-3 text-sm font-semibold text-ink";
const etiquette = "mb-1.5 block text-xs font-medium text-ink/80";
const champ =
  "h-10 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20 disabled:bg-surface disabled:text-muted";
const caseACocher = "size-4 shrink-0 accent-brand";
const ligne =
  "flex cursor-pointer items-start gap-2.5 py-1 text-sm text-ink/85 hover:text-ink";

/** Navigue vers /ventes avec les champs remplis du formulaire (URL propre, sans les champs vides). */
function urlDepuisFormulaire(form: HTMLFormElement, chemin: string) {
  const params = new URLSearchParams();
  for (const [cle, valeur] of new FormData(form)) {
    if (
      typeof valeur === "string" &&
      valeur.trim() &&
      !(cle === "tri" && valeur === "date")
    ) {
      params.append(cle, valeur.trim());
    }
  }
  const qs = params.toString();
  return qs ? `${chemin}?${qs}` : chemin;
}

/* -------------------------------------------------------------------------- */
/* Mini-calendrier des jours d'audience                                        */
/* -------------------------------------------------------------------------- */

const moisFr = new Intl.DateTimeFormat("fr-FR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const iso = (a: number, m: number, j: number) =>
  `${a}-${String(m + 1).padStart(2, "0")}-${String(j).padStart(2, "0")}`;

function CalendrierAudiences({
  dates,
  selection,
  onChoisir,
}: {
  dates: string[];
  selection?: string;
  onChoisir: (date: string) => void;
}) {
  const depart = selection ?? dates[0] ?? new Date().toISOString().slice(0, 10);
  const [mois, setMois] = useState(() => ({
    a: +depart.slice(0, 4),
    m: +depart.slice(5, 7) - 1,
  }));
  const audiences = new Set(dates);

  const premier = new Date(Date.UTC(mois.a, mois.m, 1));
  const decalage = (premier.getUTCDay() + 6) % 7; // lundi = 0
  const nbJours = new Date(Date.UTC(mois.a, mois.m + 1, 0)).getUTCDate();
  const changer = (delta: number) =>
    setMois(({ a, m }) => ({
      a: a + Math.floor((m + delta) / 12),
      m: (((m + delta) % 12) + 12) % 12,
    }));

  const fleche = (sens: 1 | -1) => (
    <button
      type="button"
      onClick={() => changer(sens)}
      aria-label={sens < 0 ? "Mois précédent" : "Mois suivant"}
      className="grid size-7 place-items-center rounded-md text-ink/70 hover:bg-surface hover:text-ink"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden
      >
        <path d={sens < 0 ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
      </svg>
    </button>
  );

  return (
    <div className="rounded-lg border border-line/80 bg-white p-3">
      <div className="mb-2 flex items-center justify-between">
        {fleche(-1)}
        <p className="text-sm font-semibold capitalize">
          {moisFr.format(premier)}
        </p>
        {fleche(1)}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
        {["L", "M", "M", "J", "V", "S", "D"].map((j, i) => (
          <span key={i} className="pb-1 font-medium text-muted">
            {j}
          </span>
        ))}
        {Array.from({ length: decalage }, (_, i) => (
          <span key={`v${i}`} />
        ))}
        {Array.from({ length: nbJours }, (_, i) => {
          const jour = iso(mois.a, mois.m, i + 1);
          const choisi = jour === selection;
          if (!audiences.has(jour) && !choisi) {
            return (
              <span
                key={jour}
                className="grid h-7 place-items-center text-xs text-ink/40"
              >
                {i + 1}
              </span>
            );
          }
          return (
            <button
              key={jour}
              type="button"
              onClick={() => onChoisir(choisi ? "" : jour)}
              aria-pressed={choisi}
              aria-label={`Audiences du ${i + 1} ${moisFr.format(premier)}`}
              className={`grid h-7 place-items-center rounded-md text-xs font-semibold transition-colors ${
                choisi
                  ? "bg-brand text-white"
                  : "bg-brand-soft text-brand-dark hover:bg-brand/20"
              }`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted">
        <span
          aria-hidden
          className="size-2.5 rounded-sm bg-brand-soft ring-1 ring-brand/30"
        />
        Jours d&apos;audience
        {selection && (
          <button
            type="button"
            onClick={() => onChoisir("")}
            className="ml-auto underline hover:text-ink"
          >
            Toutes les dates
          </button>
        )}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Panneau                                                                     */
/* -------------------------------------------------------------------------- */

function Bloc({
  titre,
  children,
}: {
  titre: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="border-t border-line/70 py-5 first-of-type:border-t-0 first-of-type:pt-0">
      <legend className={`${titreBloc} float-left w-full`}>{titre}</legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

/** Filtres latéraux de /ventes : chaque changement met à jour la liste (formulaire GET sans JavaScript). */
/** « 🔒 Réservé aux abonnés », vers la page des formules. */
function LienReserve() {
  return (
    <Link href="/abonnement" className="block text-xs text-muted hover:text-brand-dark hover:underline">
      <svg
        viewBox="0 0 24 24"
        className="mr-1 inline size-3 -translate-y-px text-brand-dark"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden
      >
        <rect x="5" y="11" width="14" height="9" rx="1.5" />
        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
      </svg>
      Réservé aux abonnés
    </Link>
  );
}

export function PanneauFiltres({
  filtres,
  total,
  datesAudience,
  nbFiltres,
  vue,
  mode = "ventes",
  occupationReservee = false,
}: {
  filtres: FiltresVentes;
  total: number;
  datesAudience: string[];
  nbFiltres: number;
  vue: string;
  /** « resultats » : ventes passées (bloc Résultat à la place de Visite) */
  mode?: "ventes" | "resultats";
  /** Visiteur non abonné : filtre Occupation verrouillé (ignoré aussi côté serveur) */
  occupationReservee?: boolean;
}) {
  const chemin = mode === "resultats" ? "/resultats" : "/ventes";
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const saisie = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [enCours, demarrer] = useTransition();
  const [ouvertMobile, setOuvertMobile] = useState(false);
  const [region, setRegion] = useState(filtres.region ?? "");
  const [date, setDate] = useState(filtres.date ?? "");
  const [tousLesTypes, setTousLesTypes] = useState(
    (filtres.types ?? []).some(
      (t) =>
        typesDeBien.indexOf(t as (typeof typesDeBien)[number]) >=
        TYPES_VISIBLES,
    ),
  );

  const appliquer = () => {
    clearTimeout(saisie.current);
    if (form.current) {
      const url = urlDepuisFormulaire(form.current, chemin);
      demarrer(() => router.push(url, { scroll: false }));
    }
  };

  // Listes, cases et boutons : immédiat ; champs texte : après une courte pause de frappe
  const surChangement = (e: React.FormEvent<HTMLFormElement>) => {
    const cible = e.target as HTMLInputElement;
    if (
      cible.type === "text" ||
      cible.type === "number" ||
      cible.type === "search"
    ) {
      clearTimeout(saisie.current);
      saisie.current = setTimeout(appliquer, 700);
    } else {
      appliquer();
    }
  };

  const departementsVisibles = region
    ? (departementsParRegion.find((r) => r.region === region)?.departements ??
      departements)
    : departements;
  const types = tousLesTypes
    ? typesDeBien
    : typesDeBien.slice(0, TYPES_VISIBLES);
  const coche = (liste: string[] | undefined, v: string) =>
    liste?.includes(v) ?? false;

  return (
    <div>
      <button
        type="button"
        onClick={() => setOuvertMobile((o) => !o)}
        aria-expanded={ouvertMobile}
        aria-controls={ID_FORMULAIRE}
        className="mb-4 flex w-full items-center justify-between rounded-lg border border-line bg-white px-4 py-3 text-sm font-semibold lg:hidden"
      >
        Filtrer les ventes{nbFiltres > 0 && ` (${nbFiltres})`}
        <svg
          viewBox="0 0 24 24"
          className={`size-4 transition-transform ${ouvertMobile ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      <form
        id={ID_FORMULAIRE}
        ref={form}
        action={chemin}
        onChange={surChangement}
        onSubmit={(e) => {
          e.preventDefault();
          appliquer();
          setOuvertMobile(false);
        }}
        className={`${ouvertMobile ? "block" : "hidden"} lg:block`}
      >
        {vue !== "liste" && <input type="hidden" name="vue" value={vue} />}
        {filtres.q && <input type="hidden" name="q" value={filtres.q} />}

        <Bloc titre="Où ?">
          <label className="block">
            <span className={etiquette}>Région</span>
            <select
              name="region"
              value={region}
              onChange={(e) => {
                setRegion(e.target.value);
                // Le département choisi n'appartient peut-être plus à la région : on le remet à zéro
                const dep = form.current?.elements.namedItem("departement");
                if (dep instanceof HTMLSelectElement) dep.value = "";
              }}
              className={champ}
            >
              <option value="">Toutes les régions</option>
              {regions.map((r) => (
                <option key={r} value={r}>
                  {nomRegion(r)}
                </option>
              ))}
            </select>
          </label>
          <label className="mt-3 block">
            <span className={etiquette}>Département</span>
            <select
              name="departement"
              defaultValue={filtres.departement ?? ""}
              className={champ}
            >
              <option value="">Tous les départements</option>
              {departementsVisibles.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.code} - {d.nom}
                </option>
              ))}
            </select>
          </label>
          <label className="mt-3 block">
            <span className={etiquette}>Commune ou code postal</span>
            <input
              name="commune"
              type="text"
              defaultValue={filtres.commune}
              placeholder="Ex. Lyon, 69003"
              className={champ}
            />
          </label>
        </Bloc>

        <Bloc titre="Type de vente">
          <label className={ligne}>
            <input
              type="checkbox"
              name="typeVente"
              value="tribunal"
              defaultChecked={coche(filtres.typesVente, "tribunal")}
              className={`${caseACocher} mt-0.5`}
            />
            <span>
              Au tribunal
              <span className="block text-xs text-muted">
                Ventes judiciaires, à l&apos;audience d&apos;adjudication
              </span>
            </span>
          </label>
          <label className={ligne}>
            <input
              type="checkbox"
              name="typeVente"
              value="notaire"
              defaultChecked={coche(filtres.typesVente, "notaire")}
              className={`${caseACocher} mt-0.5`}
            />
            <span>
              Chez le notaire
              <span className="block text-xs text-muted">
                Adjudications volontaires et ventes interactives
              </span>
            </span>
          </label>
        </Bloc>

        <Bloc
          titre={
            mode === "resultats"
              ? "Tribunal et date de vente"
              : "Tribunal et date d'audience"
          }
        >
          <label className="block">
            <span className={etiquette}>Tribunal judiciaire</span>
            <select
              name="tribunal"
              defaultValue={filtres.tribunal ?? ""}
              className={champ}
            >
              <option value="">Tous les tribunaux ({tribunaux.length})</option>
              {tribunaux.map((t) => (
                <option key={t.code} value={t.code}>
                  TJ de {t.nom}
                </option>
              ))}
            </select>
          </label>

          {mode === "ventes" && (
            <div className="mt-3 flex items-start gap-2.5 text-sm text-muted">
              <input
                type="checkbox"
                disabled
                className={`${caseACocher} mt-0.5`}
                aria-describedby="prochainement-note"
              />
              <span>
                Inclure les biens à vendre prochainement
                <span id="prochainement-note" className="mt-0.5 block">
                  <LienReserve />
                </span>
              </span>
            </div>
          )}

          <p className={`${etiquette} mt-4`}>
            {mode === "resultats" ? "Date de vente" : "Date d'audience"}
          </p>
          <input type="hidden" name="date" value={date} />
          <CalendrierAudiences
            dates={datesAudience}
            selection={date || undefined}
            onChoisir={(d) => {
              setDate(d);
              // Le champ caché est mis à jour au rendu suivant : on soumet juste après
              setTimeout(appliquer, 0);
            }}
          />
        </Bloc>

        {mode === "resultats" && (
          <Bloc titre="Résultat">
            {statutsResultat.map(([valeur, label]) => (
              <label key={valeur} className={ligne}>
                <input
                  type="checkbox"
                  name="resultat"
                  value={valeur}
                  defaultChecked={coche(filtres.resultats, valeur)}
                  className={`${caseACocher} mt-0.5`}
                />
                {label}
              </label>
            ))}
          </Bloc>
        )}

        <Bloc titre="Type de bien">
          {types.map((t) => (
            <label key={t} className={ligne}>
              <input
                type="checkbox"
                name="type"
                value={t}
                defaultChecked={coche(filtres.types, t)}
                className={`${caseACocher} mt-0.5`}
              />
              {t}
            </label>
          ))}
          <button
            type="button"
            onClick={() => setTousLesTypes((v) => !v)}
            className="mt-1.5 text-xs font-semibold text-brand-dark hover:text-brand"
          >
            {tousLesTypes
              ? "Moins de types −"
              : `${typesDeBien.length - TYPES_VISIBLES} autres types +`}
          </button>
        </Bloc>

        <Bloc titre="Mise à prix maximum">
          <label className="relative block">
            <span className="sr-only">Mise à prix maximum, en euros</span>
            <input
              name="prixMax"
              type="number"
              min={0}
              step={1000}
              inputMode="numeric"
              defaultValue={filtres.prixMax}
              placeholder="Sans limite"
              className={`${champ} pr-8`}
            />
            <span
              aria-hidden
              className="absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted"
            >
              €
            </span>
          </label>
        </Bloc>

        <Bloc titre="Occupation">
          {["Libre", "Occupé", "Loué"].map((o) => (
            <label key={o} className={ligne}>
              <input
                type="checkbox"
                name="occupation"
                value={o}
                defaultChecked={!occupationReservee && coche(filtres.occupations, o)}
                disabled={occupationReservee}
                className={`${caseACocher} mt-0.5`}
              />
              <span className={occupationReservee ? "text-muted" : undefined}>{o}</span>
            </label>
          ))}
          {occupationReservee && <LienReserve />}
        </Bloc>

        {mode === "ventes" && (
          <Bloc titre="Visite">
            {[
              ["", "Toutes les ventes"],
              ["a-venir", "Visite à venir"],
              ["passee", "Visite déjà passée"],
              ["aucune", "Pas de visite annoncée"],
            ].map(([valeur, label]) => (
              <label key={valeur || "toutes"} className={ligne}>
                <input
                  type="radio"
                  name="visite"
                  value={valeur}
                  defaultChecked={(filtres.visite ?? "") === valeur}
                  className={`${caseACocher} mt-0.5`}
                />
                {label}
              </label>
            ))}
          </Bloc>
        )}

        <Bloc titre="Référence de la vente">
          <label className="block">
            <span className="sr-only">Référence Vench</span>
            <input
              name="reference"
              type="text"
              inputMode="numeric"
              defaultValue={filtres.reference}
              placeholder="Ex. 74379"
              className={champ}
            />
          </label>
        </Bloc>

        <div className="space-y-3 border-t border-line/70 pt-5">
          <button
            type="submit"
            className={`btn-primary h-11 w-full text-sm transition-opacity ${enCours ? "opacity-70" : ""}`}
          >
            {enCours
              ? "Recherche…"
              : `Voir les ${nombre.format(total)} ${mode === "resultats" ? "résultat" : "vente"}${total > 1 ? "s" : ""}`}
          </button>
          {nbFiltres > 0 && (
            <Link
              href={urlVentes({ tri: filtres.tri }, { vue, chemin })}
              scroll={false}
              className="block text-center text-sm text-muted underline underline-offset-2 hover:text-ink"
            >
              Réinitialiser les filtres
            </Link>
          )}
          <Link
            href="/mon-compte"
            className="flex h-11 w-full items-center justify-center gap-2 rounded-md border border-ink/25 bg-white text-sm font-semibold transition-colors hover:border-brand hover:text-brand"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden
            >
              <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
              <path d="M10 20a2 2 0 0 0 4 0" />
            </svg>
            Créer une alerte
          </Link>
        </div>
      </form>
    </div>
  );
}

/** Tri de la liste : rattaché au formulaire des filtres, appliqué dès qu'il change. */
export function TriVentes({
  defaut,
  mode = "ventes",
}: {
  defaut: string;
  mode?: "ventes" | "resultats";
}) {
  return (
    <label className="flex items-center gap-2 text-sm text-muted">
      Trier par
      <select
        name="tri"
        form={ID_FORMULAIRE}
        defaultValue={defaut}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        className="h-9 rounded-md border border-line bg-white px-2.5 text-sm text-ink outline-none focus:border-brand"
      >
        <option value="date">
          {mode === "resultats"
            ? "Vente la plus récente"
            : "Audience la plus proche"}
        </option>
        <option value="recent">Publiées récemment</option>
        <option value="prix-asc">Mise à prix croissante</option>
        <option value="prix-desc">Mise à prix décroissante</option>
      </select>
    </label>
  );
}
