"use client";

import { useEffect, useRef, useState } from "react";

/** Défilement horizontal avec flèches et barre de progression (le contenu reste navigable au doigt / trackpad). */
export function Carrousel({ children, label }: { children: React.ReactNode; label: string }) {
  const piste = useRef<HTMLDivElement>(null);
  const [etat, setEtat] = useState({ debut: true, fin: false, progression: 0, visible: 1 });

  const mesurer = () => {
    const el = piste.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setEtat({
      debut: el.scrollLeft <= 4,
      fin: el.scrollLeft >= max - 4,
      progression: max > 0 ? el.scrollLeft / max : 1,
      visible: el.scrollWidth > 0 ? el.clientWidth / el.scrollWidth : 1,
    });
  };

  useEffect(() => {
    mesurer();
    window.addEventListener("resize", mesurer);
    return () => window.removeEventListener("resize", mesurer);
  }, []);

  const defiler = (sens: 1 | -1) => piste.current?.scrollBy({ left: sens * piste.current.clientWidth * 0.85, behavior: "smooth" });

  // Largeur et position du curseur de la barre de progression
  const largeur = Math.max(etat.visible, 0.12);
  const decalage = etat.progression * (1 - largeur);

  return (
    <div role="region" aria-roledescription="carrousel" aria-label={label}>
      <div className="relative">
        <div
          ref={piste}
          onScroll={mesurer}
          className="-mx-4 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth px-4 pt-2 pb-6 [scrollbar-width:none] sm:-mx-6 sm:px-6 [&::-webkit-scrollbar]:hidden"
        >
          {children}
        </div>
        {/* Fondus sur les bords */}
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-y-0 -left-4 w-12 bg-gradient-to-r from-brand-soft to-transparent transition-opacity sm:-left-6 ${etat.debut ? "opacity-0" : "opacity-100"}`}
        />
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-y-0 -right-4 w-12 bg-gradient-to-l from-brand-soft to-transparent transition-opacity sm:-right-6 ${etat.fin ? "opacity-0" : "opacity-100"}`}
        />
      </div>

      <div className="mt-4 flex items-center gap-6">
        <div className="relative h-1 flex-1 overflow-hidden rounded-full bg-brand/15">
          <div
            className="absolute inset-y-0 rounded-full bg-brand transition-[left] duration-150"
            style={{ width: `${largeur * 100}%`, left: `${decalage * 100}%` }}
          />
        </div>
        <div className="flex gap-2">
          <BoutonFleche sens={-1} disabled={etat.debut} onClick={() => defiler(-1)} />
          <BoutonFleche sens={1} disabled={etat.fin} onClick={() => defiler(1)} />
        </div>
      </div>
    </div>
  );
}

function BoutonFleche({ sens, disabled, onClick }: { sens: 1 | -1; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={sens === 1 ? "Ventes suivantes" : "Ventes précédentes"}
      className="flex size-11 items-center justify-center rounded-full border border-brand/30 bg-white text-brand shadow-sm transition hover:border-brand hover:bg-brand hover:text-white disabled:pointer-events-none disabled:opacity-35"
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
        <path d={sens === 1 ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7"} />
      </svg>
    </button>
  );
}
