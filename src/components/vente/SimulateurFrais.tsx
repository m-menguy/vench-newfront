"use client";

import { useId, useRef, useState } from "react";

import { Icone, icones } from "@/components/vente/Icone";
import { consignation as consignationParDefaut, estimerFrais } from "@/lib/frais";

const entier = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
const centimes = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pourcent = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const taux = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 3 });

/** Espace insécable classique à la place de l'espace fine (presque invisible dans les champs). */
const lisible = (texte: string) => texte.replace(/\u202f/g, "\u00a0");
const milliers = (n: number) => lisible(entier.format(n));

/** Montant en euros : centimes affichés seulement s'il y en a. */
function euros(n: number) {
  return `${lisible(Number.isInteger(n) ? entier.format(n) : centimes.format(n))} €`;
}
const signe = (n: number) => (n > 0 ? "+" : n < 0 ? "−" : "");

const ETAPES = ["Mon enchère", "Le bien", "Les frais", "Mon bilan"] as const;

type Saisie = {
  enchere: number;
  honoraires: number;
  consignation: number;
  valeur: number;
  modeTravaux: "global" | "m2";
  travaux: number;
  prixM2: number;
  surfaceTravaux: number;
  fraisPrealables: number;
  marchand: boolean;
};

const icone = {
  calculatrice: (
    <>
      <rect x="5" y="2.5" width="14" height="19" rx="2" />
      <path d="M8.5 6.5h7M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h.01M12 18h3.5" />
    </>
  ),
  fermer: <path d="M6 6l12 12M18 6L6 18" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  coche: <path d="M5 12.5l4.5 4.5L19 7.5" />,
};

/**
 * Simulateur des frais d'adjudication, en 4 étapes (enchère, bien, frais, bilan), dans une fenêtre.
 * Le calcul est enregistré sur l'appareil, par vente, pour être retrouvé à la réouverture.
 */
export function SimulateurFrais({ id, miseAPrix, surface }: { id: number; miseAPrix: number; surface?: number }) {
  const dialogue = useRef<HTMLDialogElement>(null);
  const corps = useRef<HTMLDivElement>(null);
  const cle = `vench:frais:${id}`;
  const defaut: Saisie = {
    enchere: miseAPrix,
    honoraires: 0,
    consignation: consignationParDefaut(miseAPrix),
    valeur: 0,
    modeTravaux: "global",
    travaux: 0,
    prixM2: 0,
    surfaceTravaux: surface ? Math.round(surface) : 0,
    fraisPrealables: 0,
    marchand: false,
  };
  const [s, setS] = useState<Saisie>(defaut);
  const [etape, setEtape] = useState(0);
  const [enregistre, setEnregistre] = useState(false);

  /** Met à jour la saisie et l'enregistre sur l'appareil. */
  function maj(champ: Partial<Saisie>) {
    const suivante = { ...s, ...champ };
    setS(suivante);
    try {
      localStorage.setItem(cle, JSON.stringify(suivante));
      setEnregistre(true);
    } catch {
      setEnregistre(false);
    }
  }

  function ouvrir() {
    try {
      const sauvegarde = localStorage.getItem(cle);
      if (sauvegarde) {
        setS({ ...defaut, ...(JSON.parse(sauvegarde) as Partial<Saisie>) });
        setEnregistre(true);
      }
    } catch {
      // Stockage indisponible (navigation privée…) : valeurs par défaut
    }
    setEtape(0);
    dialogue.current?.showModal();
  }

  function allerA(n: number) {
    setEtape(n);
    corps.current?.scrollTo({ top: 0 });
  }

  const frais = estimerFrais(s.enchere, { marchandDeBiens: s.marchand, fraisPrealables: s.fraisPrealables });
  const travaux = s.modeTravaux === "global" ? s.travaux : Math.round(s.prixM2 * s.surfaceTravaux * 100) / 100;
  const coutGlobal = s.enchere + frais.total + s.honoraires + travaux;
  const ecart = s.valeur > 0 ? s.valeur - coutGlobal : undefined;
  const couleurEcart = ecart === undefined ? "text-muted" : ecart >= 0 ? "text-[#17603a]" : "text-[#b42318]";
  const consignationCalculee = consignationParDefaut(miseAPrix);

  return (
    <>
      <button
        type="button"
        onClick={ouvrir}
        className="group flex w-full items-center gap-4 rounded-2xl border border-line/70 bg-white p-5 text-left transition hover:border-brand/40 hover:shadow-[0_14px_30px_-18px_rgb(15_23_42/0.3)] sm:p-6"
      >
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
          <Icone d={icone.calculatrice} className="size-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-ink group-hover:text-brand">Calculer les frais d&apos;adjudication</span>
          <span className="mt-0.5 block text-sm text-muted">Mon enchère, le bien, les frais, mon bilan : en 4 étapes</span>
        </span>
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-white transition-transform group-hover:translate-x-0.5">
          <Icone d={icones.fleche} />
        </span>
      </button>

      <dialog
        ref={dialogue}
        aria-labelledby={`frais-titre-${id}`}
        onClick={(e) => e.target === e.currentTarget && dialogue.current?.close()}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-2xl bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/40 open:flex open:flex-col"
      >
        {/* En-tête et étapes */}
        <div className="px-5 pt-5 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <h2 id={`frais-titre-${id}`} className="text-xl font-bold">
              Calculer les frais d&apos;adjudication
            </h2>
            <button
              type="button"
              onClick={() => dialogue.current?.close()}
              aria-label="Fermer"
              className="rounded-md p-1.5 text-ink/60 hover:bg-ink/5 hover:text-ink"
            >
              <Icone d={icone.fermer} className="size-5" />
            </button>
          </div>
          <ol className="mt-4 grid grid-cols-4 gap-1 rounded-xl bg-surface p-1">
            {ETAPES.map((libelle, i) => (
              <li key={libelle}>
                <button
                  type="button"
                  onClick={() => allerA(i)}
                  aria-current={etape === i ? "step" : undefined}
                  className={`flex w-full flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-xs font-semibold transition sm:flex-row sm:gap-2 sm:text-sm ${
                    etape === i ? "bg-white text-ink shadow-sm" : "text-ink/60 hover:text-ink"
                  }`}
                >
                  <span
                    className={`grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
                      etape === i ? "bg-brand text-white" : "border border-ink/25"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className="whitespace-nowrap">{libelle}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        {/* Contenu de l'étape */}
        <div ref={corps} className="min-h-0 flex-1 overflow-y-auto px-5 pt-4 pb-5 sm:px-6">
          {etape === 0 && (
            <div className="space-y-5">
              <p className="text-center text-sm text-muted">Ce que vous confiez à votre avocat</p>
              <Montant
                libelle="Mon enchère maximum"
                valeur={s.enchere}
                onChange={(enchere) => maj({ enchere })}
                aide="Le prix au-delà duquel vous arrêtez, hors frais."
                grand
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <Montant
                  libelle="Honoraires de mon avocat"
                  valeur={s.honoraires}
                  onChange={(honoraires) => maj({ honoraires })}
                  aide="Ce que votre avocat facture en plus de sa part du droit proportionnel : à lui demander. Montant TTC."
                />
                <Montant
                  libelle="Consignation à remettre"
                  valeur={s.consignation}
                  onChange={(c) => maj({ consignation: c })}
                  aide={`10 % de la mise à prix, 3 000 € au minimum, soit ${euros(consignationCalculee)} pour cette vente. À remettre à votre avocat avant l'audience ; modifiez-la s'il vous demande un autre montant.`}
                />
              </div>
              <p className="rounded-lg bg-[#faf8f6] px-4 py-3 text-center text-sm text-ink/75">
                C&apos;est votre avocat qui porte les enchères à l&apos;audience : remettez-lui votre enchère maximum par écrit
                avec le mandat.
              </p>
            </div>
          )}

          {etape === 1 && (
            <div className="space-y-5">
              <p className="text-center text-sm text-muted">
                Ce qu&apos;il vaudra une fois les travaux faits, et ce qu&apos;ils coûteront
              </p>
              <Montant
                libelle="Valeur estimée du bien"
                valeur={s.valeur}
                onChange={(valeur) => maj({ valeur })}
                aide="Le prix auquel il se vendrait, travaux faits : ventes récentes du quartier, avis d'une agence."
                grand
              />
              <fieldset>
                <legend className="mb-2 text-sm font-semibold">Travaux</legend>
                <Bascule
                  options={[
                    ["global", "Montant global"],
                    ["m2", "Prix au m²"],
                  ]}
                  valeur={s.modeTravaux}
                  onChange={(modeTravaux) => maj({ modeTravaux })}
                />
              </fieldset>
              {s.modeTravaux === "global" ? (
                <Montant
                  libelle="Montant des travaux"
                  valeur={s.travaux}
                  onChange={(t) => maj({ travaux: t })}
                  aide="Votre estimation après la visite, pour tout le bien."
                />
              ) : (
                <div>
                  <div className="grid grid-cols-2 gap-4">
                    <Montant libelle="Prix au m²" valeur={s.prixM2} onChange={(prixM2) => maj({ prixM2 })} unite="€/m²" />
                    <Montant
                      libelle="Surface concernée"
                      valeur={s.surfaceTravaux}
                      onChange={(surfaceTravaux) => maj({ surfaceTravaux })}
                      unite="m²"
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-muted">
                    {surface
                      ? `Surface indiquée dans l'annonce : ${milliers(surface)} m². Ajustez-la à celle concernée par les travaux.`
                      : "L'annonce n'indique pas la surface : saisissez celle concernée par les travaux."}
                  </p>
                  {travaux > 0 && <p className="mt-2 text-sm font-semibold">Travaux : {euros(travaux)}</p>}
                </div>
              )}
            </div>
          )}

          {etape === 2 && (
            <div className="space-y-5">
              <p className="text-center text-sm text-muted">Calculés à votre enchère maximum</p>
              <div className="grid gap-5 sm:grid-cols-2">
                <Montant
                  libelle="Frais préalables"
                  valeur={s.fraisPrealables}
                  onChange={(fraisPrealables) => maj({ fraisPrealables })}
                  aide="Annoncés environ une semaine à l'avance par l'avocat."
                />
                <fieldset>
                  <legend className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                    Vous êtes marchand de biens ?
                    <InfoBulle texte="Assujetti à la TVA, vous vous engagez à revendre le bien dans les 5 ans : les droits de mutation passent à 0,715 % du prix (art. 1115 du CGI)." />
                  </legend>
                  <Bascule
                    options={[
                      ["non", "Non"],
                      ["oui", "Oui, je m'engage à revendre"],
                    ]}
                    valeur={s.marchand ? "oui" : "non"}
                    onChange={(v) => maj({ marchand: v === "oui" })}
                  />
                </fieldset>
              </div>

              <dl className="rounded-xl border border-line/70 bg-[#faf8f6] p-4 text-sm sm:p-5">
                <Ligne
                  libelle="Droit proportionnel HT"
                  montant={frais.droitProportionnelHT}
                  info="Émolument de l'avocat fixé par un barème réglementé, dégressif selon le prix d'adjudication."
                />
                <Ligne libelle="TVA sur droit proportionnel" montant={frais.tvaDroitProportionnel} />
                <Ligne libelle="Droit proportionnel TTC" montant={frais.droitProportionnelTTC} />
                <Ligne libelle="dont avocat poursuivant (¾)" montant={frais.partPoursuivant} detail />
                <Ligne libelle="dont avocat de l'adjudicataire (¼)" montant={frais.partAdjudicataire} detail />
                <Ligne
                  libelle="Droits de mutation"
                  montant={frais.droits}
                  info="Taxes perçues par le département, la commune et l'État sur le prix d'adjudication."
                />
                <Ligne
                  libelle="Contribution de sécurité immobilière"
                  montant={frais.contribution}
                  info="Due au service de la publicité foncière : 0,1 % du prix, 15 € au minimum."
                />
                <Ligne libelle="Frais préalables" montant={frais.fraisPrealables} />
                <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-line pt-3">
                  <dt className="font-semibold">Total des frais TTC</dt>
                  <dd className="font-display text-lg font-bold whitespace-nowrap">{euros(frais.total)}</dd>
                </div>
              </dl>
              <p className="text-center text-xs text-muted">
                {s.marchand
                  ? "Droits de mutation réduits du marchand de biens : 0,715 % du prix."
                  : `Droits de mutation au taux de droit commun : ${taux.format(frais.tauxDroits * 100)} % du prix.`}
              </p>
            </div>
          )}

          {etape === 3 && (
            <div className="space-y-4">
              <p className="text-center text-sm text-muted">Si vous l&apos;emportez à votre enchère maximum</p>
              <dl className="rounded-xl bg-brand-soft p-4 text-sm sm:p-5">
                <Ligne libelle="Prix d'adjudication" montant={s.enchere} />
                <Ligne libelle="Frais préalables" montant={frais.fraisPrealables} />
                <Ligne libelle="Droit proportionnel, TVA et taxes" montant={frais.total - frais.fraisPrealables} />
                <Ligne libelle="Honoraires de mon avocat" montant={s.honoraires} />
                <Ligne libelle="Travaux" montant={travaux} />
                <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-brand/20 pt-3">
                  <dt className="font-semibold">Coût global du projet</dt>
                  <dd className="font-display text-lg font-bold whitespace-nowrap">{euros(coutGlobal)}</dd>
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-brand/20 pt-3">
                  <dt className="font-semibold">Valeur estimée du bien</dt>
                  <dd className="font-semibold whitespace-nowrap">{s.valeur > 0 ? euros(s.valeur) : "—"}</dd>
                </div>
              </dl>

              {ecart === undefined ? (
                <p className="rounded-xl border border-dashed border-line px-4 py-3 text-center text-sm text-muted">
                  Indiquez la valeur estimée du bien à l&apos;étape 2 pour connaître l&apos;écart.{" "}
                  <button type="button" onClick={() => allerA(1)} className="font-semibold text-brand-dark hover:text-brand">
                    Le bien →
                  </button>
                </p>
              ) : (
                <>
                  <div className={`rounded-xl px-4 py-3 sm:px-5 ${ecart >= 0 ? "bg-[#e3f4ea]" : "bg-[#fdecea]"}`}>
                    <div className={`flex items-baseline justify-between gap-4 font-semibold ${couleurEcart}`}>
                      <span>Écart avec la valeur estimée</span>
                      <span className="font-display text-lg font-bold whitespace-nowrap">
                        {signe(ecart)}
                        {euros(Math.abs(ecart))}
                      </span>
                    </div>
                    <div className={`mt-0.5 flex justify-between gap-4 text-sm ${couleurEcart}`}>
                      <span className="opacity-80">En pourcentage du coût global</span>
                      <span className="font-semibold">
                        {signe(ecart)}
                        {lisible(pourcent.format(Math.abs((ecart / coutGlobal) * 100)))} %
                      </span>
                    </div>
                  </div>
                  <p className="text-center text-sm text-ink/75">
                    {ecart >= 0
                      ? "Le coût global du projet reste sous la valeur estimée."
                      : "Le coût global du projet dépasse la valeur estimée."}{" "}
                    Écart avant impôts et frais de revente.
                  </p>
                </>
              )}
              {enregistre && (
                <p className="flex items-start justify-center gap-2 text-xs text-muted">
                  <Icone d={icone.coche} className="mt-px text-[#17603a]" />
                  Enregistré sur cet appareil : vous retrouvez votre calcul en rouvrant cette fiche.
                </p>
              )}
            </div>
          )}

          {etape < 3 && (
            <button type="button" onClick={() => allerA(etape + 1)} className="btn-primary mx-auto mt-6 flex w-full max-w-xs py-3">
              Suivant
            </button>
          )}
        </div>

        {/* Synthèse */}
        <div className="border-t border-line/70 bg-[#faf8f6] px-5 py-3 sm:px-6">
          {etape < 3 && (
            <dl className="mb-2 grid grid-cols-3 gap-2 text-center">
              <div>
                <dt className="text-xs text-muted">Total des frais</dt>
                <dd className="font-display text-sm font-bold sm:text-base">{euros(frais.total)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Coût global</dt>
                <dd className="font-display text-sm font-bold sm:text-base">{euros(coutGlobal)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Écart</dt>
                <dd className={`font-display text-sm font-bold sm:text-base ${couleurEcart}`}>
                  {ecart === undefined ? "—" : `${signe(ecart)}${euros(Math.abs(ecart))}`}
                </dd>
              </div>
            </dl>
          )}
          <p className="text-center text-xs text-muted">
            Ce calcul ne remplace pas l&apos;évaluation des frais que votre avocat doit vous remettre.
          </p>
        </div>
      </dialog>
    </>
  );
}

/** Champ de saisie d'un montant (espaces des milliers ajoutés à la frappe). */
function Montant({
  libelle,
  valeur,
  onChange,
  aide,
  unite = "€",
  grand = false,
}: {
  libelle: string;
  valeur: number;
  onChange: (n: number) => void;
  aide?: string;
  unite?: string;
  grand?: boolean;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={`mb-2 block text-sm font-semibold ${grand ? "text-center" : ""}`}>
        {libelle}
      </label>
      <div className="relative">
        <input
          id={id}
          inputMode="numeric"
          value={valeur ? milliers(valeur) : ""}
          placeholder="0"
          onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, "")) || 0)}
          aria-describedby={aide ? `${id}-aide` : undefined}
          className={`field font-display font-semibold placeholder:text-ink/30 ${
            grand ? "h-14 pr-12 text-center text-2xl font-bold" : "pr-12 text-right text-base"
          }`}
        />
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted">{unite}</span>
      </div>
      {aide && (
        <p id={`${id}-aide`} className={`mt-1.5 text-xs leading-relaxed text-muted ${grand ? "text-center" : ""}`}>
          {aide}
        </p>
      )}
    </div>
  );
}

/** Choix entre deux options, en boutons segmentés. */
function Bascule<T extends string>({
  options,
  valeur,
  onChange,
}: {
  options: [T, string][];
  valeur: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-1 rounded-xl bg-surface p-1">
      {options.map(([v, libelle]) => (
        <button
          key={v}
          type="button"
          aria-pressed={valeur === v}
          onClick={() => onChange(v)}
          className={`rounded-lg px-3 py-2 text-sm leading-tight font-semibold transition ${
            valeur === v ? "bg-white text-ink shadow-sm" : "text-ink/60 hover:text-ink"
          }`}
        >
          {libelle}
        </button>
      ))}
    </div>
  );
}

/** Ligne libellé / montant d'un détail de frais. */
function Ligne({ libelle, montant, info, detail = false }: { libelle: string; montant: number; info?: string; detail?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 ${detail ? "py-0.5 pl-4 text-xs text-muted" : "py-1"}`}>
      <dt className="flex items-center gap-1.5">
        {libelle}
        {info && <InfoBulle texte={info} />}
      </dt>
      <dd className="font-semibold whitespace-nowrap">{euros(montant)}</dd>
    </div>
  );
}

/** Pictogramme « i » : explication au survol ou au toucher. */
function InfoBulle({ texte }: { texte: string }) {
  return (
    <span className="group relative inline-flex">
      <button type="button" aria-label={texte} className="text-muted hover:text-ink focus:text-ink focus:outline-none">
        <Icone d={icone.info} className="size-3.5" />
      </button>
      <span
        role="tooltip"
        className="pointer-events-none invisible absolute bottom-full left-1/2 z-10 mb-2 w-60 -translate-x-1/2 rounded-lg bg-ink px-3 py-2 text-xs leading-relaxed font-normal text-white opacity-0 shadow-lg transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
      >
        {texte}
      </span>
    </span>
  );
}
