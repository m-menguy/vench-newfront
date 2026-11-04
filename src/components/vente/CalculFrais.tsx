"use client";

import { useState } from "react";

import { estimerFrais } from "@/lib/frais";
import { formatPrix } from "@/lib/format";

const nombre = new Intl.NumberFormat("fr-FR");

/** Simulateur : frais d'adjudication estimés pour un prix d'adjudication saisi. */
export function CalculFrais({ miseAPrix }: { miseAPrix: number }) {
  const [saisie, setSaisie] = useState(nombre.format(miseAPrix));
  const prix = Number(saisie.replace(/\D/g, "")) || 0;
  const frais = estimerFrais(prix);

  const lignes = [
    ["Droits d'enregistrement (5,81 %)", frais.droits],
    ["Émoluments de l'avocat (TTC)", frais.emoluments],
    ["Contribution de sécurité immobilière", frais.contribution],
  ] as const;

  return (
    <div>
      <label htmlFor="prix-adjudication" className="text-sm font-semibold">
        Prix d&apos;adjudication envisagé
      </label>
      <div className="relative mt-2">
        <input
          id="prix-adjudication"
          inputMode="numeric"
          value={saisie}
          onChange={(e) => {
            const n = Number(e.target.value.replace(/\D/g, ""));
            setSaisie(n ? nombre.format(n) : "");
          }}
          className="field pr-10 font-display text-base font-semibold"
        />
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted">€</span>
      </div>

      <dl className="mt-4 divide-y divide-line/70 text-sm">
        {lignes.map(([libelle, montant]) => (
          <div key={libelle} className="flex justify-between gap-4 py-2">
            <dt className="text-muted">{libelle}</dt>
            <dd className="font-semibold whitespace-nowrap">{formatPrix(montant)}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 pt-3">
          <dt className="font-semibold">Frais estimés</dt>
          <dd className="font-display text-lg font-bold whitespace-nowrap text-brand">{formatPrix(frais.total)}</dd>
        </div>
        <div className="flex justify-between gap-4 py-1">
          <dt className="text-muted">Budget total</dt>
          <dd className="font-semibold whitespace-nowrap">{formatPrix(prix + frais.total)}</dd>
        </div>
      </dl>
      <p className="mt-3 text-xs text-muted">
        Estimation indicative, hors frais préalables de la procédure (annoncés à l&apos;audience) et honoraires de
        votre avocat.
      </p>
    </div>
  );
}
