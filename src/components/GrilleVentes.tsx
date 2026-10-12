import { VenteCard } from "@/components/VenteCard";
import type { Vente } from "@/lib/types";

export function GrilleVentes({ ventes }: { ventes: Vente[] }) {
  if (ventes.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-line p-10 text-center text-muted">
        Aucune vente ne correspond à vos critères.
      </p>
    );
  }
  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {ventes.map((v) => (
        <VenteCard key={v.id} vente={v} />
      ))}
    </div>
  );
}

export function GrilleVentesSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="h-96 animate-pulse rounded-lg bg-surface" />
      ))}
    </div>
  );
}
