"use client";

import { useSyncExternalStore } from "react";

import { joursRestants } from "@/lib/format";

const aujourdhui = () => new Date().toISOString().slice(0, 10);
const sansAbonnement = () => () => {};

/** « dans 42 jours », calculé côté client pour rester juste malgré le cache serveur. */
export function CompteARebours({ date }: { date: string }) {
  const ref = useSyncExternalStore(sansAbonnement, aujourdhui, () => null);
  if (!ref) return null;
  const n = joursRestants(date, ref);
  if (n < 0) return null;
  return <>{n === 0 ? "aujourd'hui" : n === 1 ? "demain" : `dans ${n} jours`}</>;
}
