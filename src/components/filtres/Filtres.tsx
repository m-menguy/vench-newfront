"use client";

import { useEffect, useId, useRef, useState } from "react";

import { departements, regions, tribunaux, typesDeBien } from "@/data/referentiel";
import { formatPrix } from "@/lib/format";

/* -------------------------------------------------------------------------- */
/* Menu déroulant générique                                                    */
/* Le panneau reste dans le DOM quand il est fermé : ses champs sont envoyés   */
/* avec le formulaire parent (GET), sans JavaScript supplémentaire.            */
/* -------------------------------------------------------------------------- */

type DropdownProps = {
  label: string;
  /** Valeur courante résumée dans le bouton (ex. « ≤ 100 000 € ») */
  resume?: string;
  children: React.ReactNode;
  largeur?: string;
  aligne?: "gauche" | "droite";
  /** Affiche un pied « Effacer / Appliquer » */
  onEffacer?: () => void;
  className?: string;
};

export function Dropdown({ label, resume, children, largeur = "w-72", aligne = "gauche", onEffacer, className = "" }: DropdownProps) {
  const [ouvert, setOuvert] = useState(false);
  const racine = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!ouvert) return;
    const clicExterieur = (e: PointerEvent) => {
      if (!racine.current?.contains(e.target as Node)) setOuvert(false);
    };
    const echap = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(false);
    document.addEventListener("pointerdown", clicExterieur);
    document.addEventListener("keydown", echap);
    return () => {
      document.removeEventListener("pointerdown", clicExterieur);
      document.removeEventListener("keydown", echap);
    };
  }, [ouvert]);

  return (
    <div ref={racine} className={`relative ${className}`}>
      <button
        type="button"
        aria-expanded={ouvert}
        aria-controls={id}
        onClick={() => setOuvert((o) => !o)}
        className={`flex w-full items-center justify-between gap-2 rounded-xl px-4 py-3 text-left font-display text-sm whitespace-nowrap transition-colors ${
          resume ? "bg-brand-soft text-ink" : "text-ink hover:bg-surface"
        } ${ouvert ? "ring-2 ring-brand/30" : ""}`}
      >
        <span className="truncate">
          <span className={resume ? "font-semibold" : ""}>{label}</span>
          {resume && <span className="text-brand"> · {resume}</span>}
        </span>
        <svg
          viewBox="0 0 24 24"
          className={`size-4 shrink-0 text-muted transition-transform ${ouvert ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          aria-hidden
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      <div
        id={id}
        hidden={!ouvert}
        className={`absolute top-full z-50 mt-2 max-w-[calc(100vw-2rem)] rounded-2xl border border-line/70 bg-white p-4 text-ink shadow-[0_16px_40px_-12px_rgb(0_0_0/0.25)] ${largeur} ${
          aligne === "droite" ? "right-0" : "left-0"
        }`}
      >
        {children}
        {onEffacer && (
          <div className="mt-4 flex items-center justify-between border-t border-line/70 pt-3">
            <button type="button" onClick={onEffacer} className="text-sm text-muted underline hover:text-ink">
              Effacer
            </button>
            <button type="submit" className="btn-primary rounded-full px-4 py-2">
              Appliquer
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Filtres                                                                     */
/* -------------------------------------------------------------------------- */

const caseACocher = "size-4 shrink-0 accent-brand";
const ligneOption = "flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm hover:bg-surface";

export function FiltreTypes({ defaut = [], ...rest }: { defaut?: string[] } & Partial<DropdownProps>) {
  const [choix, setChoix] = useState<string[]>(defaut);
  const basculer = (t: string) => setChoix((c) => (c.includes(t) ? c.filter((x) => x !== t) : [...c, t]));
  const resume = choix.length === 1 ? choix[0] : choix.length > 1 ? `${choix.length} types` : undefined;

  return (
    <Dropdown label="Type de bien" resume={resume} onEffacer={() => setChoix([])} {...rest}>
      <div className="space-y-0.5">
        {typesDeBien.map((t) => (
          <label key={t} className={ligneOption}>
            <input type="checkbox" name="type" value={t} checked={choix.includes(t)} onChange={() => basculer(t)} className={caseACocher} />
            {t}
          </label>
        ))}
      </div>
    </Dropdown>
  );
}

const plafonds = [50_000, 100_000, 200_000, 500_000];

export function FiltreBudget({ min, max, ...rest }: { min?: number; max?: number } & Partial<DropdownProps>) {
  const [bas, setBas] = useState(min ? String(min) : "");
  const [haut, setHaut] = useState(max ? String(max) : "");
  const resume =
    bas && haut
      ? `${formatPrix(+bas)} – ${formatPrix(+haut)}`
      : haut
        ? `≤ ${formatPrix(+haut)}`
        : bas
          ? `≥ ${formatPrix(+bas)}`
          : undefined;

  return (
    <Dropdown label="Budget" resume={resume} largeur="w-80" onEffacer={() => (setBas(""), setHaut(""))} {...rest}>
      <p className="mb-2 text-xs font-semibold text-muted uppercase">Mise à prix</p>
      <div className="flex">
        <input
          type="number"
          name="prixMin"
          min={0}
          step={1000}
          inputMode="numeric"
          placeholder="Min €"
          value={bas}
          onChange={(e) => setBas(e.target.value)}
          className="field rounded-r-none"
        />
        <input
          type="number"
          name="prixMax"
          min={0}
          step={1000}
          inputMode="numeric"
          placeholder="Max €"
          value={haut}
          onChange={(e) => setHaut(e.target.value)}
          className="field -ml-px rounded-l-none"
        />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {plafonds.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => (setBas(""), setHaut(String(p)))}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
              haut === String(p) && !bas ? "bg-brand text-white" : "bg-surface hover:bg-brand-soft hover:text-brand"
            }`}
          >
            ≤ {formatPrix(p)}
          </button>
        ))}
      </div>
    </Dropdown>
  );
}

export function FiltreTribunal({ defaut, ...rest }: { defaut?: string } & Partial<DropdownProps>) {
  const [valeur, setValeur] = useState(defaut ?? "");
  const [recherche, setRecherche] = useState("");
  const q = recherche.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const liste = tribunaux.filter((t) => t.slug.includes(q.replace(/[^a-z0-9]+/g, "-")));
  const choisi = tribunaux.find((t) => t.code === valeur);

  return (
    <Dropdown label="Tribunal" resume={choisi ? choisi.nom : undefined} largeur="w-80" {...rest}>
      <input type="hidden" name="tribunal" value={valeur} />
      <input
        type="search"
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
        placeholder="Rechercher un tribunal…"
        className="field mb-2"
        aria-label="Rechercher un tribunal"
      />
      <ul className="max-h-64 space-y-0.5 overflow-y-auto">
        {valeur && (
          <li>
            <button type="button" onClick={() => setValeur("")} className={`${ligneOption} w-full text-muted`}>
              Tous les tribunaux
            </button>
          </li>
        )}
        {liste.map((t) => (
          <li key={t.code}>
            <button
              type="button"
              onClick={() => setValeur(t.code)}
              className={`${ligneOption} w-full justify-between ${t.code === valeur ? "font-semibold text-brand" : ""}`}
            >
              TJ de {t.nom}
              {t.code === valeur && <span aria-hidden>✓</span>}
            </button>
          </li>
        ))}
        {liste.length === 0 && <li className="px-2 py-2 text-sm text-muted">Aucun tribunal trouvé</li>}
      </ul>
    </Dropdown>
  );
}

export function FiltreLocalisation({
  region: regionDefaut,
  departement: departementDefaut,
  ...rest
}: { region?: string; departement?: string } & Partial<DropdownProps>) {
  const [region, setRegion] = useState(regionDefaut ?? "");
  const [departement, setDepartement] = useState(departementDefaut ?? "");
  const dep = departements.find((d) => d.code === departement);
  const resume = dep ? `${dep.code} ${dep.nom}` : region || undefined;

  return (
    <Dropdown label="Région / département" resume={resume} onEffacer={() => (setRegion(""), setDepartement(""))} {...rest}>
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold text-muted uppercase">Région</span>
        <select name="region" value={region} onChange={(e) => setRegion(e.target.value)} className="field">
          <option value="">Toutes</option>
          {regions.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </label>
      <label className="mt-3 block">
        <span className="mb-1.5 block text-xs font-semibold text-muted uppercase">Département</span>
        <select name="departement" value={departement} onChange={(e) => setDepartement(e.target.value)} className="field">
          <option value="">Tous</option>
          {departements.map((d) => (
            <option key={d.code} value={d.code}>
              {d.code} - {d.nom}
            </option>
          ))}
        </select>
      </label>
    </Dropdown>
  );
}

const occupations = ["Libre", "Occupé", "Loué"];

export function FiltreDisponibilite({ defaut, ...rest }: { defaut?: string } & Partial<DropdownProps>) {
  const [valeur, setValeur] = useState(defaut ?? "");
  return (
    <Dropdown label="Disponibilité" resume={valeur || undefined} largeur="w-56" onEffacer={() => setValeur("")} {...rest}>
      <div className="space-y-0.5">
        {["", ...occupations].map((o) => (
          <label key={o || "tous"} className={ligneOption}>
            <input
              type="radio"
              name="occupation"
              value={o}
              checked={valeur === o}
              onChange={() => setValeur(o)}
              className={caseACocher}
            />
            {o || "Toutes"}
          </label>
        ))}
      </div>
    </Dropdown>
  );
}

const tris = [
  { valeur: "date", label: "Date de vente" },
  { valeur: "prix-asc", label: "Prix croissant" },
  { valeur: "prix-desc", label: "Prix décroissant" },
];

/** Tri : appliqué immédiatement (soumet le formulaire parent). */
export function FiltreTri({ defaut = "date", ...rest }: { defaut?: string } & Partial<DropdownProps>) {
  const [valeur, setValeur] = useState(defaut);
  const libelle = tris.find((t) => t.valeur === valeur)?.label;
  return (
    <Dropdown label="Trier" resume={valeur === "date" ? undefined : libelle} largeur="w-56" aligne="droite" {...rest}>
      <div className="space-y-0.5">
        {tris.map((t) => (
          <label key={t.valeur} className={ligneOption}>
            <input
              type="radio"
              name="tri"
              value={t.valeur}
              checked={valeur === t.valeur}
              onChange={(e) => {
                setValeur(t.valeur);
                e.currentTarget.form?.requestSubmit();
              }}
              className={caseACocher}
            />
            {t.label}
          </label>
        ))}
      </div>
    </Dropdown>
  );
}
