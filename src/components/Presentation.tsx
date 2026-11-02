import Image from "next/image";
import Link from "next/link";

// Éditeurs à l'origine de Vench, cités dans le texte de présentation
const journaux = [
  { src: "petites-affiches-des-AM.png", nom: "Petites Affiches des Alpes-Maritimes", href: "https://www.petitesaffiches.fr" },
  { src: "affiches-parisiennes.png", nom: "Affiches Parisiennes", href: "https://www.affiches-parisiennes.com" },
  { src: "nouvelles-publications.png", nom: "Les Nouvelles Publications", href: "https://www.nouvellespublications.com" },
  { src: "le-tout-lyon.png", nom: "Le Tout Lyon", href: "https://www.le-tout-lyon.fr" },
];

/** Bloc de présentation de Vench : accroche, appels à l'action et journaux partenaires. */
export function Presentation() {
  return (
    <section className="relative overflow-hidden py-16 lg:py-20">
      {/* Halos décoratifs */}
      <div aria-hidden className="absolute -top-32 -right-32 size-[28rem] rounded-full bg-brand/10 blur-3xl" />
      <div aria-hidden className="absolute -bottom-40 -left-24 size-80 rounded-full bg-brand-light/10 blur-3xl" />

      <div className="container-site relative">
        <div className="mx-auto max-w-3xl text-center">
          <Image
            src="/img/logo.svg"
            alt="Vench"
            width={150}
            height={32}
            className="mx-auto mb-6 h-8 w-auto"
          />

          <h2 className="font-display text-3xl leading-tight font-bold sm:text-4xl lg:text-5xl">
            Le site des ventes aux enchères{" "}
            <span className="relative whitespace-nowrap text-brand">
              immobilières
              <svg
                aria-hidden
                viewBox="0 0 300 12"
                preserveAspectRatio="none"
                className="absolute -bottom-2 left-0 h-3 w-full text-brand/35"
              >
                <path d="M2 9C60 3 140 1 298 6" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
              </svg>
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted">
            <strong className="font-semibold text-ink">VENCH</strong> est une plateforme réalisée par différents
            acteurs de la presse judiciaire. Elle référence les ventes aux enchères immobilières et judiciaires sur
            l’intégralité du territoire français et regroupe le plus grand nombre d’enchères publiques possibles.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/ventes" className="btn-primary rounded-full px-6 py-3">
              Découvrir les ventes
            </Link>
            <Link href="/guide" className="btn rounded-full px-6 py-3 text-ink hover:text-brand">
              Comment ça marche ?
            </Link>
          </div>
        </div>

        <div className="mx-auto mt-14 max-w-4xl border-t border-line pt-8">
          <p className="mb-6 text-center text-sm text-muted">Une plateforme portée par la presse judiciaire</p>
          <ul className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
            {journaux.map((j) => (
              <li key={j.src}>
                <a href={j.href} target="_blank" rel="noopener">
                  <Image
                    src={`/img/partners/${j.src}`}
                    alt={j.nom}
                    width={160}
                    height={60}
                    className="h-12 w-auto opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0"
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
