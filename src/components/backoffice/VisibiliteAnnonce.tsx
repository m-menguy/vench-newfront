"use client";

import { useState } from "react";

import { Picto, pictos } from "@/components/backoffice/ui";

/** Bascule « Visible sur Vench » de l'annonce. TODO : enregistrer via l'API (mise en valeur payante). */
export function VisibiliteAnnonce({
  visible: initial,
  miseEnValeur,
}: {
  visible: boolean;
  miseEnValeur: boolean;
}) {
  const [visible, setVisible] = useState(initial);
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line/70 bg-white px-3.5 py-2">
      <Picto
        d={visible ? pictos.oeil : pictos.oeilBarre}
        className="size-4 text-ink/70"
      />
      <span className="text-sm">
        <span className="block font-semibold">Visible sur Vench</span>
        <span className="block text-xs text-muted">
          {visible
            ? miseEnValeur
              ? "Mise en valeur payée jusqu'à l'audience"
              : "En ligne"
            : "Masquée aux visiteurs"}
        </span>
      </span>
      <input
        type="checkbox"
        checked={visible}
        onChange={(e) => setVisible(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className="relative ml-2 h-5 w-9 shrink-0 rounded-full bg-ink/25 transition-colors peer-checked:bg-brand peer-focus-visible:ring-2 peer-focus-visible:ring-brand/30 after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-4"
      />
    </label>
  );
}
