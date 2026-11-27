import Image from "next/image";

/** ratio : largeur / hauteur du logo (fichier rogné au plus près). */
type Journal = { src: string; ratio: number; nom: string; href?: string };

// Éditeurs de presse et partenaires à l'origine de Vench (logos diffusés avec leur accord)
const journaux: Journal[] = [
  { src: "le-parisien.png", ratio: 3.62, nom: "Le Parisien", href: "https://www.leparisien.fr" },
  { src: "les-echos.png", ratio: 4.58, nom: "Les Echos", href: "https://www.lesechos.fr" },
  { src: "agence-ferrari.png", ratio: 3.85, nom: "Agence Ferrari & Cie", href: "https://www.ferrari.fr" },
  { src: "affiches-parisiennes.png", ratio: 3.79, nom: "Affiches Parisiennes", href: "https://www.affiches-parisiennes.com" },
  { src: "petites-affiches-des-AM.png", ratio: 3.89, nom: "Petites Affiches des Alpes-Maritimes", href: "https://www.petitesaffiches.fr" },
  { src: "nouvelles-publications.png", ratio: 2.59, nom: "Les Nouvelles Publications", href: "https://www.nouvellespublications.com" },
  { src: "le-tout-lyon.png", ratio: 3.04, nom: "Le Tout Lyon", href: "https://www.le-tout-lyon.fr" },
  { src: "la-semaine-de-l-ile-de-france.png", ratio: 2.66, nom: "La Semaine de l'Île-de-France" },
  { src: "le-moniteur-de-seine-et-marne.png", ratio: 3.86, nom: "Le Moniteur de Seine-et-Marne" },
  { src: "journal-du-batiment-et-des-tp.png", ratio: 3.47, nom: "Le Journal du bâtiment et des TP" },
  { src: "tpbm.png", ratio: 2.63, nom: "Travaux Publics & Bâtiments du Midi" },
  { src: "le-patriote.png", ratio: 4.67, nom: "Le Patriote Beaujolais – Val de Saône" },
  { src: "l-essor-isere.png", ratio: 3.02, nom: "L'Essor Isère" },
  { src: "l-essor-loire.png", ratio: 3.02, nom: "L'Essor Loire" },
  { src: "le-regional.png", ratio: 3.52, nom: "Le Régional" },
  { src: "le-republicain.png", ratio: 4.8, nom: "Le Républicain" },
  { src: "vaucluse-hebdo.png", ratio: 3.91, nom: "Vaucluse Hebdo" },
  { src: "le-var-information.png", ratio: 2.41, nom: "Le Var Information" },
];

/**
 * Équilibre optique : à hauteur égale, un logo très large paraît plus imposant qu'un logo compact.
 * On ajuste la hauteur pour que les surfaces se rapprochent (référence : ratio 3,5).
 */
function echelle(ratio: number) {
  return Math.min(1.2, Math.max(0.85, Math.sqrt(3.5 / ratio))).toFixed(3);
}

/** Bandeau des journaux partenaires, affiché sous le bandeau de recherche de la page d’accueil. */
export function JournauxPartenaires() {
  return (
    <section aria-label="Journaux partenaires" className="border-b border-line/70 bg-white">
      <div className="container-site flex flex-col items-center gap-4 py-4 md:flex-row md:gap-10">
        <p className="shrink-0 text-xs text-muted md:text-sm">Une plateforme portée par la presse judiciaire</p>
        {/* Défilement continu : la liste est doublée et glisse de moitié, en boucle (≈ 5 s par logo) */}
        <div className="defilement-masque w-full min-w-0 flex-1 overflow-hidden">
          <ul className="defilement flex w-max items-center [animation-duration:95s] hover:[animation-play-state:paused]">
            {[...journaux, ...journaux].map((j, i) => {
              const copie = i >= journaux.length;
              const logo = (
                <Image
                  src={`/img/partners/${j.src}`}
                  alt={j.nom}
                  width={Math.round(120 * j.ratio)}
                  height={120}
                  style={{ "--echelle": echelle(j.ratio) } as React.CSSProperties}
                  className="h-[calc(1.5rem*var(--echelle))] w-auto opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0 md:h-[calc(1.875rem*var(--echelle))]"
                />
              );
              return (
                <li key={i} className="shrink-0 px-6 md:px-8" aria-hidden={copie || undefined}>
                  {j.href ? (
                    <a href={j.href} target="_blank" rel="noopener" tabIndex={copie ? -1 : undefined}>
                      {logo}
                    </a>
                  ) : (
                    logo
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
