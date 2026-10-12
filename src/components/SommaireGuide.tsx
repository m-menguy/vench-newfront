import Link from "next/link";

import { guide } from "@/data/editorial";

/** Sommaire du guide (pilier > chapitres > pages), avec la page courante mise en avant. */
export function SommaireGuide({ actif }: { actif?: string }) {
  const lien = (slug: string, libelle: string, classe = "") => (
    <Link
      href={`/guide/${slug}`}
      aria-current={slug === actif ? "page" : undefined}
      className={`block rounded-lg px-3 py-1.5 transition-colors hover:bg-brand-soft hover:text-brand ${
        slug === actif ? "bg-brand-soft font-semibold text-brand" : ""
      } ${classe}`}
    >
      {libelle}
    </Link>
  );

  return (
    <nav aria-label="Sommaire du guide" className="text-sm">
      {lien(guide.pilier.slug, guide.pilier.libelle, "font-display font-semibold")}
      <ol className="mt-3 space-y-5">
        {guide.sommaire.map((c, i) => (
          <li key={c.slug}>
            <p className="mb-1 px-3 font-display text-xs font-semibold tracking-widest text-brand uppercase">
              Chapitre {i + 1}
            </p>
            {lien(c.slug, c.libelle, "font-display font-semibold")}
            <ul className="mt-1 ml-3 space-y-0.5 border-l border-line pl-2 text-muted">
              {c.pages.map((p) => (
                <li key={p.slug}>{lien(p.slug, p.libelle)}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </nav>
  );
}
