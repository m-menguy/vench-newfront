import Link from "next/link";

import { urlVentes } from "@/lib/search-params";
import type { FiltresVentes } from "@/lib/ventes";

/** Pages affichées : la première, la dernière et les voisines de la page courante. */
function pagesAffichees(page: number, nbPages: number) {
  const pages = [...new Set([1, page - 1, page, page + 1, nbPages])].filter((p) => p >= 1 && p <= nbPages);
  return pages.sort((a, b) => a - b).flatMap((p, i, t) => (i > 0 && p - t[i - 1] > 1 ? ["…", p] : [p]));
}

export function Pagination({
  filtres,
  vue,
  page,
  nbPages,
  chemin,
}: {
  filtres: FiltresVentes;
  vue: string;
  page: number;
  nbPages: number;
  chemin?: string;
}) {
  if (nbPages <= 1) return null;
  const bouton = "grid h-9 min-w-9 place-items-center rounded-md px-2.5 text-sm font-semibold transition-colors";
  return (
    <nav aria-label="Pagination" className="mt-8 flex flex-wrap items-center justify-center gap-1.5">
      {page > 1 && (
        <Link
          href={urlVentes(filtres, { chemin, vue, page: page - 1 })}
          className={`${bouton} border border-line bg-white hover:border-brand`}
        >
          ← Précédente
        </Link>
      )}
      {pagesAffichees(page, nbPages).map((p, i) =>
        p === "…" ? (
          <span key={`e${i}`} className="px-1 text-muted">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={urlVentes(filtres, { chemin, vue, page: p as number })}
            aria-current={p === page ? "page" : undefined}
            className={`${bouton} ${p === page ? "bg-ink text-white" : "border border-line bg-white hover:border-brand"}`}
          >
            {p}
          </Link>
        ),
      )}
      {page < nbPages && (
        <Link
          href={urlVentes(filtres, { chemin, vue, page: page + 1 })}
          className={`${bouton} border border-line bg-white hover:border-brand`}
        >
          Suivante →
        </Link>
      )}
    </nav>
  );
}

export function Squelette() {
  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[16.5rem_1fr] lg:gap-10">
      <div className="hidden h-[40rem] animate-pulse rounded-xl bg-white lg:block" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-96 animate-pulse rounded-xl bg-white" />
        ))}
      </div>
    </div>
  );
}
