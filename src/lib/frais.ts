// Estimation indicative des frais d'adjudication (hors frais préalables, propres à chaque vente).

/** Droits de mutation : taux de droit commun (départements au taux plafond). */
const TAUX_DROITS = 0.0580665;
/** Marchand de biens assujetti à la TVA qui s'engage à revendre sous 5 ans (art. 1115 CGI) : taux réduit. */
const TAUX_DROITS_MARCHAND = 0.00715;
const CONTRIBUTION_SECURITE_IMMOBILIERE = 0.001;
const TVA = 0.2;

/** Barème proportionnel des émoluments de l'avocat poursuivant (HT), par tranche. */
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

export type DetailFrais = { droits: number; emoluments: number; contribution: number; total: number };

export function estimerFrais(prix: number, { marchandDeBiens = false } = {}): DetailFrais {
  const p = Math.max(0, prix);
  const droits = p * (marchandDeBiens ? TAUX_DROITS_MARCHAND : TAUX_DROITS);
  const emoluments = emolumentsHT(p) * (1 + TVA);
  const contribution = p * CONTRIBUTION_SECURITE_IMMOBILIERE;
  return { droits, emoluments, contribution, total: droits + emoluments + contribution };
}

/** Consignation à remettre à l'avocat : 10 % de la mise à prix, 3 000 € minimum. */
export function consignation(miseAPrix: number) {
  return Math.max(3_000, Math.round(miseAPrix * 0.1));
}
