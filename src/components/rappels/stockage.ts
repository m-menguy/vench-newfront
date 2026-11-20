"use client";

import { useSyncExternalStore } from "react";

/* Listes mémorisées dans le navigateur, en attendant l'API du compte. */

/** Alertes activées, sous la forme « 166704:visite » ou « 166704:vente ». */
export const CLE_RAPPELS = "vench:alertes";
export type TypeRappel = "visite" | "vente";
export const cleAlerte = (id: number, type: TypeRappel) => `${id}:${type}`;
export const CLE_RAPPELS_VUS = "vench:rappels-vus";

export function lireListe<T>(cle: string): T[] | null {
  try {
    const brut = localStorage.getItem(cle);
    return brut === null ? null : (JSON.parse(brut) as T[]);
  } catch {
    return null;
  }
}

export function ecrireListe<T>(cle: string, valeurs: T[]) {
  try {
    localStorage.setItem(cle, JSON.stringify(valeurs));
  } catch {}
  window.dispatchEvent(new Event(cle));
}

/** Alerte J-7 / J-1 sur la visite ou sur l'audience d'une vente. */
export function useRappel(id: number, type: TypeRappel) {
  const brut = useSyncExternalStore(
    (rappel) => {
      window.addEventListener(CLE_RAPPELS, rappel);
      window.addEventListener("storage", rappel);
      return () => {
        window.removeEventListener(CLE_RAPPELS, rappel);
        window.removeEventListener("storage", rappel);
      };
    },
    () => {
      try {
        return localStorage.getItem(CLE_RAPPELS) ?? "[]";
      } catch {
        return "[]";
      }
    },
    () => "[]",
  );
  const cles: string[] = JSON.parse(brut);
  const cle = cleAlerte(id, type);
  const actif = cles.includes(cle);
  const basculer = () => ecrireListe(CLE_RAPPELS, actif ? cles.filter((c) => c !== cle) : [...cles, cle]);
  return { actif, basculer };
}
