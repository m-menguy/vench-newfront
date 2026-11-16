import Image from "next/image";

// Éditeurs de presse judiciaire à l'origine de Vench
const journaux = [
  { src: "petites-affiches-des-AM.png", nom: "Petites Affiches des Alpes-Maritimes", href: "https://www.petitesaffiches.fr" },
  { src: "affiches-parisiennes.png", nom: "Affiches Parisiennes", href: "https://www.affiches-parisiennes.com" },
  { src: "nouvelles-publications.png", nom: "Les Nouvelles Publications", href: "https://www.nouvellespublications.com" },
  { src: "le-tout-lyon.png", nom: "Le Tout Lyon", href: "https://www.le-tout-lyon.fr" },
];

/** Bandeau des journaux partenaires, affiché sous le bandeau de recherche de la page d’accueil. */
export function JournauxPartenaires() {
  return (
    <section aria-label="Journaux partenaires" className="border-b border-line/70 bg-white">
      <div className="container-site flex flex-col items-center gap-4 py-4 md:flex-row md:gap-10">
        <p className="shrink-0 text-xs text-muted md:text-sm">Une plateforme portée par la presse judiciaire</p>
        {/* Défilement continu : la liste est répétée 4 fois (pour couvrir les grands écrans) et glisse de moitié, en boucle */}
        <div className="defilement-masque w-full min-w-0 flex-1 overflow-hidden">
          <ul className="defilement flex w-max items-center hover:[animation-play-state:paused]">
            {[...journaux, ...journaux, ...journaux, ...journaux].map((j, i) => (
              <li key={i} className="shrink-0 px-6 md:px-8" aria-hidden={i >= journaux.length || undefined}>
                <a href={j.href} target="_blank" rel="noopener" tabIndex={i >= journaux.length ? -1 : undefined}>
                  <Image
                    src={`/img/partners/${j.src}`}
                    alt={j.nom}
                    width={160}
                    height={60}
                    className="h-7 w-auto opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0 md:h-9"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
