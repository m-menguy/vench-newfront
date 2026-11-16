"use client";

import { useEffect, useState } from "react";

/** Barre d'onglets collante sous le menu : met en avant la section en cours de lecture. */
export function SousNavigation({ sections }: { sections: { id: string; label: string }[] }) {
  const [actif, setActif] = useState(sections[0]?.id);

  useEffect(() => {
    const observateur = new IntersectionObserver(
      (entrees) => {
        const visible = entrees
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActif(visible.target.id);
      },
      // Zone de lecture : bande haute de l'écran, sous le menu et la barre d'onglets
      { rootMargin: "-130px 0px -60% 0px" },
    );
    for (const s of sections) {
      const el = document.getElementById(s.id);
      if (el) observateur.observe(el);
    }
    return () => observateur.disconnect();
  }, [sections]);

  return (
    <nav
      aria-label="Sections de la page"
      className="sticky top-16 z-30 -mx-4 mt-6 bg-[#faf8f6]/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6"
    >
      <ul className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
        {sections.map((s) => (
          <li key={s.id} className="shrink-0">
            <a
              href={`#${s.id}`}
              aria-current={actif === s.id ? "true" : undefined}
              className={`block rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
                actif === s.id
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-white text-ink/75 hover:border-ink/40 hover:text-ink"
              }`}
            >
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
