// Estimation indicative des frais d'adjudication.

/** Droits de mutation : taux de droit commun (départements au taux plafond). */
export const TAUX_DROITS = 0.0580665;
/** Marchand de biens assujetti à la TVA qui s'engage à revendre sous 5 ans (art. 1115 CGI) : taux réduit. */
export const TAUX_DROITS_MARCHAND = 0.00715;
/** Contribution de sécurité immobilière : 0,1 % du prix, 15 € minimum (art. 879 CGI). */
const TAUX_CONTRIBUTION = 0.001;
const CONTRIBUTION_MINIMUM = 15;
const TVA = 0.2;

/** Barème proportionnel des émoluments de l'avocat (droit proportionnel HT), par tranche. */
const TRANCHES_EMOLUMENTS: [plafond: number, taux: number][] = [
  [6_500, 0.07256],
  [17_000, 0.02993],
  [60_000, 0.01995],
  [Infinity, 0.01497],
];

function emolumentsHT(prix: number) {
  let total = 0;
  let plancher = 0;
  for (const [plafond, taux] of TRANCHES_EMOLUMENTS) {
    if (prix <= plancher) break;
    total += (Math.min(prix, plafond) - plancher) * taux;
    plancher = plafond;
  }
  return total;
}

/** Arrondi au centime, sans erreur de virgule flottante (1 718,605 → 1 718,61). */
const arrondi = (n: number) => Number(`${Math.round(Number(`${n.toFixed(8)}e2`))}e-2`);

export type DetailFrais = {
  droitProportionnelHT: number;
  tvaDroitProportionnel: number;
  droitProportionnelTTC: number;
  /** Part de l'avocat poursuivant (¾ du droit proportionnel TTC) */
  partPoursuivant: number;
  /** Part de l'avocat de l'adjudicataire (¼) */
  partAdjudicataire: number;
  /** Droits de mutation */
  droits: number;
  tauxDroits: number;
  contribution: number;
  fraisPrealables: number;
  total: number;
};

/** Frais d'adjudication TTC pour un prix donné (montants arrondis au centime). */
export function estimerFrais(
  prix: number,
  { marchandDeBiens = false, fraisPrealables = 0 }: { marchandDeBiens?: boolean; fraisPrealables?: number } = {},
): DetailFrais {
  const p = Math.max(0, prix);
  const droitProportionnelHT = arrondi(emolumentsHT(p));
  const tvaDroitProportionnel = arrondi(droitProportionnelHT * TVA);
  const droitProportionnelTTC = arrondi(droitProportionnelHT + tvaDroitProportionnel);
  const partPoursuivant = arrondi(droitProportionnelTTC * 0.75);
  const tauxDroits = marchandDeBiens ? TAUX_DROITS_MARCHAND : TAUX_DROITS;
  const droits = arrondi(p * tauxDroits);
  const contribution = p > 0 ? arrondi(Math.max(CONTRIBUTION_MINIMUM, p * TAUX_CONTRIBUTION)) : 0;
  const prealables = Math.max(0, fraisPrealables);
  return {
    droitProportionnelHT,
    tvaDroitProportionnel,
    droitProportionnelTTC,
    partPoursuivant,
    partAdjudicataire: arrondi(droitProportionnelTTC - partPoursuivant),
    droits,
    tauxDroits,
    contribution,
    fraisPrealables: prealables,
    total: arrondi(droitProportionnelTTC + droits + contribution + prealables),
  };
}

/** Consignation à remettre à l'avocat : 10 % de la mise à prix, 3 000 € minimum. */
export function consignation(miseAPrix: number) {
  return Math.max(3_000, Math.round(miseAPrix * 0.1));
}
