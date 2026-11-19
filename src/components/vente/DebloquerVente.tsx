"use client";

import Image from "next/image";
import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";

import { souscrireOffre, type EtatSouscription } from "@/app/actions";
import { Icone } from "@/components/vente/Icone";
import {
  contenusReserves,
  formatEuros,
  formules,
  prixDAppel,
  prixFormule,
  reductionAnnuelleMax,
  type IdFormule,
  type Rythme,
  type Zone,
} from "@/lib/offres";

type Props = {
  vente: { id: string; titre: string; lieu: string; miseAPrix: string; image?: string };
  departement?: { nom: string; code: string };
  tribunal?: string;
};

const coche = <path d="M5 12.5l4 4 10-10" />;

// Une icône par contenu réservé (même ordre que `contenusReserves`)
const iconesReserves = [
  <path
    key="a"
    d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"
  />,
  <path key="b" d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  <path key="c" d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h6" />,
  <path key="d" d="M4 6h16v12H4zM4 7l8 6 8-6" />,
  <path key="e" d="M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0zM4 21a8 8 0 0 1 16 0" />,
  <path key="f" d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  <path key="g" d="M9 3L3 6v15l6-3 6 3 6-3V3l-6 3-6-3zM9 3v15M15 6v15" />,
  <path key="h" d="M5 3h14v18H5zM8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 19h8" />,
];

/** Encart « Le reste de la fiche est réservé aux abonnés » + panneau de souscription « Débloquer cette vente ». */
export function DebloquerVente({
  autresVentes,
  complement,
  ...props
}: Props & { autresVentes: number; complement?: string }) {
  const dialogue = useRef<HTMLDialogElement>(null);
  const [formuleInitiale, setFormuleInitiale] = useState<IdFormule>("essentiel");
  const [ouverture, setOuverture] = useState(0);
  const ouvrir = (f: IdFormule) => {
    setFormuleInitiale(f);
    setOuverture((n) => n + 1);
    dialogue.current?.showModal();
  };

  return (
    <>
      <section aria-labelledby="reserve-titre" className="rounded-2xl border border-brand/25 bg-brand-soft p-6 sm:p-7">
        <h2 id="reserve-titre" className="text-xl font-bold">
          Le reste de la fiche est réservé aux abonnés
        </h2>
        <ul className="mt-5 grid gap-x-6 gap-y-3 text-sm text-ink/85 sm:grid-cols-2 lg:grid-cols-3">
          {contenusReserves.map((c, i) => (
            <li key={c} className="flex gap-2.5">
              <Icone d={iconesReserves[i]} className="mt-0.5 size-4 text-brand" />
              {c}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => ouvrir("essentiel")} className="btn-primary px-5 py-3">
            Débloquer dès {formatEuros(prixDAppel)} par mois
          </button>
          <Link
            href="/abonnement"
            className="rounded-md px-4 py-3 text-sm font-semibold text-ink underline decoration-brand/40 underline-offset-4 hover:text-brand"
          >
            Comparer les formules
          </Link>
        </div>
        <div className="mt-5 space-y-1.5 border-t border-brand/15 pt-4 text-xs text-ink/70">
          {autresVentes > 0 && (
            <p>
              L&apos;abonnement débloque aussi{" "}
              {autresVentes === 1 ? "l'autre vente" : `les ${autresVentes} autres ventes`} à venir{" "}
              {complement ?? "dans ce département"}.
            </p>
          )}
          <p>
            Juste cette vente ?{" "}
            <button
              type="button"
              onClick={() => ouvrir("pass")}
              className="font-semibold text-brand-dark underline underline-offset-2 hover:text-brand"
            >
              Débloquer la vente pour {formatEuros(prixFormule("pass", "departement", "mois"))}
            </button>
            , accès jusqu&apos;à l&apos;audience, sans renouvellement.
          </p>
        </div>
      </section>

      <dialog
        ref={dialogue}
        aria-labelledby="debloquer-titre"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md bg-[#faf8f6] p-0 text-ink shadow-2xl backdrop:bg-ink/40 open:flex open:flex-col"
      >
        <PanneauSouscription
          key={ouverture}
          {...props}
          formuleInitiale={formuleInitiale}
          fermer={() => dialogue.current?.close()}
        />
      </dialog>
    </>
  );
}

const titreSection = "flex items-center gap-2 text-sm font-bold";
const pastille = "flex size-5 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white";
const champ = "field";
const libelle = "mb-1 block text-xs font-semibold";
const erreur = "mt-1 text-xs text-red-700";
const carteChoix =
  "flex cursor-pointer items-start gap-3 rounded-xl border border-line/80 bg-white px-3.5 py-3 transition-colors hover:border-brand/50 has-checked:border-brand has-checked:bg-brand-soft/60";

function PanneauSouscription({
  vente,
  departement,
  tribunal,
  formuleInitiale,
  fermer,
}: Props & { formuleInitiale: IdFormule; fermer: () => void }) {
  const [etat, action, enCours] = useActionState<EtatSouscription, FormData>(souscrireOffre, { statut: "idle" });
  const [formule, setFormule] = useState<IdFormule>(formuleInitiale);
  const [zone, setZone] = useState<Zone>("departement");
  const [rythme, setRythme] = useState<Rythme>("mois");
  const [compte, setCompte] = useState<"nouveau" | "existant">("nouveau");
  const corps = useRef<HTMLDivElement>(null);

  const pass = formule === "pass";
  const montant = prixFormule(formule, zone, rythme);
  const e = etat.erreurs ?? {};

  // Après envoi, ramène en haut du panneau (message de succès) ou à la première erreur.
  useEffect(() => {
    if (etat.statut === "succes") corps.current?.scrollTo({ top: 0 });
    if (etat.statut === "erreur") corps.current?.querySelector("[aria-invalid]")?.scrollIntoView({ block: "center" });
  }, [etat]);

  return (
    <>
      <div className="flex items-center justify-between border-b border-line/70 bg-white px-5 py-4">
        <h2 id="debloquer-titre" className="font-bold">
          Débloquer cette vente
        </h2>
        <button
          type="button"
          onClick={fermer}
          aria-label="Fermer"
          className="rounded-md p-1.5 text-ink/60 hover:bg-ink/5 hover:text-ink"
        >
          <Icone d={<path d="M6 6l12 12M18 6L6 18" />} className="size-5" />
        </button>
      </div>

      <div ref={corps} className="flex-1 overflow-y-auto px-5 py-5">
        {/* Rappel de la vente */}
        <div className="flex items-center gap-3 rounded-xl border border-line/70 bg-white p-3">
          <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-surface">
            {vente.image && <Image src={vente.image} alt="" fill sizes="56px" className="object-cover" />}
          </div>
          <div className="min-w-0 text-sm">
            <p className="line-clamp-2 font-semibold">{vente.titre}</p>
            <p className="text-xs text-muted">
              {vente.lieu} · Mise à prix {vente.miseAPrix}
            </p>
          </div>
        </div>

        {etat.statut === "succes" ? (
          <div role="status" className="mt-6 rounded-2xl bg-white p-5 text-center shadow-sm">
            <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-brand-soft text-brand">
              <Icone d={coche} className="size-5" />
            </span>
            <p className="mt-3 font-display text-lg font-bold">La vente est débloquée</p>
            <p className="mt-1 text-sm text-ink/70">
              Votre reçu et le récapitulatif de votre formule partent par e-mail.
            </p>
            <button type="button" onClick={fermer} className="btn-primary mt-5 w-full">
              Voir la fiche complète
            </button>
          </div>
        ) : (
          <form
            id="form-souscription"
            noValidate
            // Envoi manuel plutôt que action={…} : évite la réinitialisation automatique du formulaire,
            // qui effacerait la saisie quand il reste une erreur à corriger.
            onSubmit={(ev) => {
              ev.preventDefault();
              const donnees = new FormData(ev.currentTarget);
              startTransition(() => action(donnees));
            }}
            className="mt-5 space-y-7"
          >
            <input type="hidden" name="vente" value={vente.id} />

            <ul className="space-y-1.5 text-xs text-ink/75">
              {contenusReserves.map((c) => (
                <li key={c} className="flex gap-2">
                  <Icone d={coche} className="mt-px size-3.5 text-brand" />
                  {c}
                </li>
              ))}
            </ul>

            {/* 1. Formule */}
            <fieldset className="space-y-2">
              <legend className={`${titreSection} mb-3`}>
                <span className={pastille}>1</span>Votre formule
              </legend>
              {formules.map((f) => (
                <label key={f.id} className={carteChoix}>
                  <input
                    type="radio"
                    name="formule"
                    value={f.id}
                    checked={formule === f.id}
                    onChange={() => setFormule(f.id)}
                    className="mt-0.5 size-4 accent-brand"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                      {f.nom}
                      {f.badge && (
                        <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-semibold text-white">
                          {f.badge}
                        </span>
                      )}
                    </span>
                    <span className="block text-xs text-muted">{f.resume}</span>
                  </span>
                  <span className="text-right text-sm font-bold whitespace-nowrap">
                    {formatEuros(prixFormule(f.id, zone, rythme))}
                    <span className="block text-[11px] font-normal text-muted">
                      {f.id === "pass" ? "une fois" : rythme === "mois" ? "par mois" : "par an"}
                    </span>
                  </span>
                </label>
              ))}
            </fieldset>

            {!pass && (
              <>
                {/* Zone */}
                <fieldset>
                  <legend className="mb-2 text-xs font-semibold">Zone</legend>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        {
                          id: "departement",
                          nom: departement ? `${departement.nom} (${departement.code})` : "Un département",
                          note: "Le département de cette vente",
                        },
                        { id: "france", nom: "France entière", note: "Tous les départements" },
                      ] as const
                    ).map((z) => (
                      <label key={z.id} className={carteChoix}>
                        <input
                          type="radio"
                          name="zone"
                          value={z.id}
                          checked={zone === z.id}
                          onChange={() => setZone(z.id)}
                          className="mt-0.5 size-4 accent-brand"
                        />
                        <span className="min-w-0 text-sm font-semibold">
                          {z.nom}
                          <span className="block text-[11px] font-normal text-muted">{z.note}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                {/* Rythme */}
                <fieldset>
                  <legend className="mb-2 text-xs font-semibold">Rythme</legend>
                  <Segments
                    nom="rythme"
                    valeur={rythme}
                    onChange={setRythme}
                    options={[
                      { id: "mois", label: "Au mois, sans engagement" },
                      { id: "annee", label: `À l'année, jusqu'à ${reductionAnnuelleMax} % moins cher` },
                    ]}
                  />
                </fieldset>
              </>
            )}

            {/* 2. Compte */}
            <fieldset className="space-y-3">
              <legend className={`${titreSection} mb-3`}>
                <span className={pastille}>2</span>Votre compte
              </legend>
              <Segments
                nom="compte"
                valeur={compte}
                onChange={setCompte}
                options={[
                  { id: "nouveau", label: "Créer mon compte" },
                  { id: "existant", label: "J'ai déjà un compte" },
                ]}
              />
              <Champ id="email" label="Adresse e-mail" erreur={e.email}>
                <input type="email" autoComplete="email" inputMode="email" placeholder="vous@exemple.fr" />
              </Champ>
              <Champ
                id="motDePasse"
                label="Mot de passe"
                erreur={e.motDePasse}
                aide={compte === "nouveau" ? "8 caractères minimum." : undefined}
              >
                <input type="password" autoComplete={compte === "nouveau" ? "new-password" : "current-password"} />
              </Champ>
              {compte === "nouveau" && (
                <>
                  <Champ id="nom" label="Nom et prénom, ou société" erreur={e.nom}>
                    <input autoComplete="name" />
                  </Champ>
                  <label className="flex gap-2.5 text-xs text-ink/80">
                    <input
                      type="checkbox"
                      name="alerte"
                      defaultChecked
                      className="mt-px size-4 shrink-0 accent-brand"
                    />
                    M&apos;alerter des nouvelles ventes {tribunal ? `au TJ de ${tribunal}` : "de ce département"}{" "}
                    (modifiable à tout moment).
                  </label>
                </>
              )}
            </fieldset>

            {/* 3. Paiement */}
            <fieldset className="space-y-3">
              <legend className={`${titreSection} mb-3`}>
                <span className={pastille}>3</span>Paiement par carte
              </legend>
              {/* TODO : remplacer par les champs hébergés du prestataire de paiement (iframe). Volontairement
                  sans attribut name : le numéro de carte ne doit jamais être envoyé à notre serveur. */}
              <div>
                <label htmlFor="carte-numero" className={libelle}>
                  Numéro de carte
                </label>
                <input
                  id="carte-numero"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  placeholder="1234 1234 1234 1234"
                  className={champ}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="carte-expiration" className={libelle}>
                    Expiration
                  </label>
                  <input
                    id="carte-expiration"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    placeholder="MM / AA"
                    className={champ}
                  />
                </div>
                <div>
                  <label htmlFor="carte-cvc" className={libelle}>
                    Cryptogramme
                  </label>
                  <input
                    id="carte-cvc"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    placeholder="3 chiffres au dos"
                    className={champ}
                  />
                </div>
              </div>
            </fieldset>

            {/* Récapitulatif */}
            <div className="space-y-3 border-t border-line/70 pt-5">
              <div className="flex items-baseline justify-between">
                <p className="font-bold">À payer aujourd&apos;hui</p>
                <p className="font-display text-2xl font-bold">{formatEuros(montant)}</p>
              </div>
              <p className="-mt-2 text-xs text-muted">
                {pass
                  ? "Paiement unique : accès à cette vente jusqu'à son audience, sans renouvellement."
                  : `Puis ${formatEuros(montant)} par ${rythme === "mois" ? "mois" : "an"}, sans engagement.`}
              </p>
              <Case nom="cgv" erreur={e.cgv}>
                J&apos;accepte les{" "}
                <Link
                  href="/mentions-legales"
                  target="_blank"
                  className="font-semibold underline decoration-brand underline-offset-2"
                >
                  conditions générales de vente
                </Link>
                .
              </Case>
              <Case nom="acces" erreur={e.acces}>
                Je demande l&apos;accès immédiat à la fiche et renonce à mon droit de rétractation de 14 jours.
              </Case>
            </div>
          </form>
        )}
      </div>

      {etat.statut !== "succes" && (
        <div className="border-t border-line/70 bg-white px-5 py-4">
          <button
            type="submit"
            form="form-souscription"
            disabled={enCours}
            className="btn-primary w-full py-3 disabled:opacity-60"
          >
            {enCours ? "Paiement en cours…" : `Payer ${formatEuros(montant)} et débloquer la vente`}
          </button>
          <p className="mt-2 text-center text-[11px] text-muted">
            Paiement sécurisé.{" "}
            {pass ? (
              "Rien à résilier."
            ) : (
              <>
                Résiliable en ligne à tout moment :{" "}
                <Link href="/resilier-abonnement" className="underline underline-offset-2 hover:text-brand">
                  résilier un abonnement
                </Link>
                .
              </>
            )}
          </p>
        </div>
      )}
    </>
  );
}

function Segments<T extends string>({
  nom,
  valeur,
  onChange,
  options,
}: {
  nom: string;
  valeur: T;
  onChange: (v: T) => void;
  options: { id: T; label: string }[];
}) {
  return (
    <div className="grid grid-cols-2 gap-1 rounded-xl bg-ink/5 p-1">
      {options.map((o) => (
        <label
          key={o.id}
          className="cursor-pointer rounded-lg px-2 py-2 text-center text-xs font-semibold text-ink/70 transition-colors has-checked:bg-ink has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-brand"
        >
          <input
            type="radio"
            name={nom}
            value={o.id}
            checked={valeur === o.id}
            onChange={() => onChange(o.id)}
            className="sr-only"
          />
          {o.label}
        </label>
      ))}
    </div>
  );
}

function Champ({
  id,
  label,
  erreur: message,
  aide,
  children,
}: {
  id: string;
  label: string;
  erreur?: string;
  aide?: string;
  children: React.ReactElement<React.InputHTMLAttributes<HTMLInputElement>>;
}) {
  const idChamp = `souscription-${id}`;
  const desc = message ? `${idChamp}-erreur` : aide ? `${idChamp}-aide` : undefined;
  return (
    <div>
      <label htmlFor={idChamp} className={libelle}>
        {label}
      </label>
      <input
        {...children.props}
        id={idChamp}
        name={id}
        className={champ}
        aria-invalid={!!message || undefined}
        aria-describedby={desc}
      />
      {message ? (
        <p id={desc} className={erreur}>
          {message}
        </p>
      ) : (
        aide && (
          <p id={desc} className="mt-1 text-xs text-muted">
            {aide}
          </p>
        )
      )}
    </div>
  );
}

function Case({ nom, erreur: message, children }: { nom: string; erreur?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="flex gap-2.5 text-xs text-ink/80">
        <input
          type="checkbox"
          name={nom}
          aria-invalid={!!message || undefined}
          className="mt-px size-4 shrink-0 accent-brand"
        />
        <span>{children}</span>
      </label>
      {message && <p className={`${erreur} pl-6.5`}>{message}</p>}
    </div>
  );
}
