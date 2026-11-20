"use client";

import { useActionState, useState } from "react";

import { enregistrerCabinet, type EtatCabinet } from "@/app/actions";
import {
  DOMAINES,
  FONCTIONS,
  LONGUEUR_DESCRIPTION,
  type AvocatCabinet,
  type Cabinet,
} from "@/lib/cabinet";

const carte = "rounded-2xl border border-line/70 bg-white p-5 sm:p-6";
const titre = "text-lg font-bold";
const libelle = "mb-1.5 block text-xs font-semibold";
const erreurTexte = "mt-1 text-xs text-red-700";

function Champ({
  label,
  erreur,
  className = "",
  children,
}: {
  label: string;
  erreur?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className={libelle}>{label}</span>
      {children}
      {erreur && <span className={erreurTexte}>{erreur}</span>}
    </label>
  );
}

/** Formulaire « Mon cabinet » avec aperçu en direct de l'encart affiché sur les fiches de vente. */
export function FormulaireCabinet({ cabinet }: { cabinet: Cabinet }) {
  const [etat, action, enCours] = useActionState<EtatCabinet, FormData>(
    enregistrerCabinet,
    { statut: "idle" },
  );
  const [c, setC] = useState(cabinet);
  const [avocats, setAvocats] = useState<(AvocatCabinet & { cle: number })[]>(
    cabinet.avocats.map((a, i) => ({ ...a, cle: i })),
  );
  const e = etat.erreurs ?? {};

  const maj =
    <K extends keyof Cabinet>(cle: K) =>
    (
      ev: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) =>
      setC((p) => ({ ...p, [cle]: ev.target.value }));
  const majAvocat = (cle: number, champ: keyof AvocatCabinet, valeur: string) =>
    setAvocats((liste) =>
      liste.map((a) => (a.cle === cle ? { ...a, [champ]: valeur } : a)),
    );
  const basculerDomaine = (d: string) =>
    setC((p) => ({
      ...p,
      domaines: p.domaines.includes(d)
        ? p.domaines.filter((x) => x !== d)
        : [...p.domaines, d],
    }));

  return (
    <form
      action={action}
      className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]"
    >
      <div className="min-w-0 space-y-6">
        {/* Le cabinet */}
        <section className={carte} aria-labelledby="cabinet-titre">
          <h2 id="cabinet-titre" className={titre}>
            Le cabinet
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Champ label="Nom du cabinet" erreur={e.nom}>
              <input
                name="nom"
                value={c.nom}
                onChange={maj("nom")}
                className="field"
                autoComplete="organization"
              />
            </Champ>
            <Champ label="Barreau">
              <input
                name="barreau"
                value={c.barreau}
                onChange={maj("barreau")}
                className="field"
              />
            </Champ>
            <Champ
              label="Présentation du cabinet"
              erreur={e.description}
              className="sm:col-span-2"
            >
              <textarea
                name="description"
                value={c.description}
                onChange={maj("description")}
                rows={5}
                maxLength={LONGUEUR_DESCRIPTION}
                className="field"
                placeholder="Votre activité, vos tribunaux, votre accompagnement des enchérisseurs…"
              />
              <span className="mt-1 block text-right text-xs text-muted">
                {c.description.length} / {LONGUEUR_DESCRIPTION}
              </span>
            </Champ>
          </div>

          <fieldset className="mt-2">
            <legend className={libelle}>Domaines d&apos;intervention</legend>
            <div className="flex flex-wrap gap-2">
              {DOMAINES.map((d) => {
                const actif = c.domaines.includes(d);
                return (
                  <label
                    key={d}
                    className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm transition-colors has-focus-visible:ring-2 has-focus-visible:ring-brand/30 ${
                      actif
                        ? "border-brand/40 bg-brand-soft text-brand-dark"
                        : "border-line text-ink/70 hover:border-brand"
                    }`}
                  >
                    <input
                      type="checkbox"
                      name="domaines"
                      value={d}
                      checked={actif}
                      onChange={() => basculerDomaine(d)}
                      className="sr-only"
                    />
                    {d}
                  </label>
                );
              })}
            </div>
          </fieldset>
        </section>

        {/* Coordonnées */}
        <section className={carte} aria-labelledby="coordonnees-titre">
          <h2 id="coordonnees-titre" className={titre}>
            Coordonnées
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-6">
            <Champ label="Adresse" className="sm:col-span-6">
              <input
                name="adresse"
                value={c.adresse}
                onChange={maj("adresse")}
                className="field"
                autoComplete="street-address"
              />
            </Champ>
            <Champ label="Code postal" className="sm:col-span-2">
              <input
                name="codePostal"
                value={c.codePostal}
                onChange={maj("codePostal")}
                inputMode="numeric"
                maxLength={5}
                className="field"
                autoComplete="postal-code"
              />
            </Champ>
            <Champ label="Ville" className="sm:col-span-4">
              <input
                name="ville"
                value={c.ville}
                onChange={maj("ville")}
                className="field"
                autoComplete="address-level2"
              />
            </Champ>
            <Champ
              label="E-mail du cabinet"
              erreur={e.email}
              className="sm:col-span-3"
            >
              <input
                name="email"
                type="email"
                value={c.email}
                onChange={maj("email")}
                className="field"
                autoComplete="email"
              />
            </Champ>
            <Champ
              label="Téléphone"
              erreur={e.telephone}
              className="sm:col-span-3"
            >
              <input
                name="telephone"
                type="tel"
                value={c.telephone}
                onChange={maj("telephone")}
                className="field"
                autoComplete="tel"
              />
            </Champ>
            <Champ
              label="Site internet (facultatif)"
              erreur={e.siteWeb}
              className="sm:col-span-6"
            >
              <input
                name="siteWeb"
                type="url"
                value={c.siteWeb ?? ""}
                onChange={maj("siteWeb")}
                placeholder="https://"
                className="field"
                autoComplete="url"
              />
            </Champ>
          </div>
        </section>

        {/* Avocats */}
        <section className={carte} aria-labelledby="avocats-titre">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="avocats-titre" className={titre}>
              Avocats du cabinet
            </h2>
            <button
              type="button"
              onClick={() =>
                setAvocats((l) => [
                  ...l,
                  {
                    cle: Math.max(-1, ...l.map((a) => a.cle)) + 1,
                    nom: "",
                    fonction: "Avocat",
                  },
                ])
              }
              className="text-sm font-semibold text-brand-dark hover:text-brand"
            >
              + Ajouter un avocat
            </button>
          </div>
          {e.avocats && <p className={erreurTexte}>{e.avocats}</p>}
          <ul className="mt-4 space-y-3">
            {avocats.map((a) => (
              <li
                key={a.cle}
                className="grid gap-3 rounded-xl border border-line/70 bg-[#faf8f6] p-4 sm:grid-cols-12"
              >
                <Champ label="Prénom et nom" className="sm:col-span-5">
                  <input
                    name="avocat-nom"
                    value={a.nom}
                    onChange={(ev) => majAvocat(a.cle, "nom", ev.target.value)}
                    className="field"
                  />
                </Champ>
                <Champ label="Fonction" className="sm:col-span-4">
                  <select
                    name="avocat-fonction"
                    value={a.fonction}
                    onChange={(ev) =>
                      majAvocat(a.cle, "fonction", ev.target.value)
                    }
                    className="field"
                  >
                    {FONCTIONS.map((f) => (
                      <option key={f}>{f}</option>
                    ))}
                  </select>
                </Champ>
                <div className="-mt-1 flex items-end justify-end sm:col-span-3 sm:mt-0">
                  <button
                    type="button"
                    onClick={() =>
                      setAvocats((l) => l.filter((x) => x.cle !== a.cle))
                    }
                    disabled={avocats.length === 1}
                    className="text-sm text-muted sm:h-10 transition-colors hover:text-red-700 disabled:invisible"
                  >
                    Retirer
                  </button>
                </div>
                <Champ label="E-mail (facultatif)" className="sm:col-span-6">
                  <input
                    name="avocat-email"
                    type="email"
                    value={a.email ?? ""}
                    onChange={(ev) =>
                      majAvocat(a.cle, "email", ev.target.value)
                    }
                    className="field"
                  />
                </Champ>
                <Champ
                  label="Ligne directe (facultatif)"
                  className="sm:col-span-6"
                >
                  <input
                    name="avocat-telephone"
                    type="tel"
                    value={a.telephone ?? ""}
                    onChange={(ev) =>
                      majAvocat(a.cle, "telephone", ev.target.value)
                    }
                    className="field"
                  />
                </Champ>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Aperçu et enregistrement */}
      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className={carte}>
          <p className="text-xs font-semibold text-brand-dark">
            Aperçu sur vos fiches
          </p>
          <p className="mt-3 font-bold">{c.nom || "Nom du cabinet"}</p>
          {c.barreau && (
            <p className="text-xs text-muted">
              Avocats au barreau de {c.barreau}
            </p>
          )}
          {c.description && (
            <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-ink/80">
              {c.description}
            </p>
          )}
          {c.domaines.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {c.domaines.map((d) => (
                <li
                  key={d}
                  className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs text-brand-dark"
                >
                  {d}
                </li>
              ))}
            </ul>
          )}
          <dl className="mt-4 space-y-1.5 border-t border-line/70 pt-4 text-sm">
            {(c.adresse || c.ville) && (
              <dd className="text-ink/80">
                {c.adresse}
                {c.adresse && <br />}
                {c.codePostal} {c.ville}
              </dd>
            )}
            {c.telephone && <dd className="font-semibold">{c.telephone}</dd>}
            {c.email && <dd className="text-brand-dark">{c.email}</dd>}
            {c.siteWeb && (
              <dd className="truncate text-brand-dark">
                {c.siteWeb.replace(/^https?:\/\//, "")}
              </dd>
            )}
          </dl>
          {avocats.some((a) => a.nom) && (
            <ul className="mt-4 space-y-1 border-t border-line/70 pt-4 text-sm">
              {avocats
                .filter((a) => a.nom)
                .map((a) => (
                  <li key={a.cle}>
                    <span className="font-medium">{a.nom}</span>{" "}
                    <span className="text-muted">· {a.fonction}</span>
                  </li>
                ))}
            </ul>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="submit"
            disabled={enCours}
            className="btn-primary w-full disabled:opacity-60"
          >
            {enCours ? "Enregistrement…" : "Enregistrer"}
          </button>
          <p role="status" className="min-h-5 text-center text-sm">
            {etat.statut === "succes" && (
              <span className="text-green-700">
                Modifications enregistrées.
              </span>
            )}
            {etat.statut === "erreur" && (
              <span className="text-red-700">
                Vérifiez les champs signalés.
              </span>
            )}
          </p>
        </div>
      </aside>
    </form>
  );
}
