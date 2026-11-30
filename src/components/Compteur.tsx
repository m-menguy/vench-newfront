"use client";

import { useEffect, useState } from "react";

const nombre = new Intl.NumberFormat("fr-FR");
const DUREE = 1200;

/** Nombre qui défile de 0 jusqu'à sa valeur au chargement (valeur finale affichée sans JS ou si l'animation est réduite). */
export function Compteur({ valeur }: { valeur: number }) {
  const [affiche, setAffiche] = useState(valeur);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let image = 0;
    const debut = performance.now();
    const pas = (t: number) => {
      const p = Math.min(1, (t - debut) / DUREE);
      // Décélération en fin de course
      setAffiche(Math.round(valeur * (1 - (1 - p) ** 3)));
      if (p < 1) image = requestAnimationFrame(pas);
    };
    image = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(image);
  }, [valeur]);

  return <span className="tabular-nums">{nombre.format(affiche)}</span>;
}
