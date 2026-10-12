"use client";

import { useSyncExternalStore } from "react";

import { joursRestants } from "@/lib/format";

const aujourdhui = () => new Date().toISOString().slice(0, 10);
const sansAbonnement = () => () => {};

/** Badge « J - n », calculé côté client pour rester juste malgré le cache serveur. */
export function JoursRestants({ date, className = "" }: { date: string; className?: string }) {
  const ref = useSyncExternalStore(sansAbonnement, aujourdhui, () => null);
  if (!ref) return null;
  const n = joursRestants(date, ref);
  if (n < 0) return null;
  return (
    <span className={`rounded bg-brand px-1.5 py-0.5 text-xs font-bold text-white ${className}`}>
      {n === 0 ? "Aujourd'hui" : `J - ${n}`}
    </span>
  );
}
