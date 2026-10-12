import Image from "next/image";
import Link from "next/link";

const atouts = [
  { icone: "picto-ventes", titre: "98 %", texte: "des ventes judiciaires présentes sur le site" },
  { icone: "picto-expertises", titre: "Expertise", texte: "de la presse judiciaire en France" },
  { icone: "picto-certifiees", titre: "Certifiées", texte: "Annonces vérifiées auprès de l'avocat" },
  { icone: "picto-resultats", titre: "Résultats", texte: "des ventes aux enchères consultables" },
];

/** Bloc de présentation de Vench : accroche + 4 atouts. */
export function Presentation() {
  return (
    <section className="relative overflow-hidden py-20 lg:py-28">
      {/* Halos décoratifs */}
      <div aria-hidden className="absolute -top-32 -right-32 size-[28rem] rounded-full bg-brand/10 blur-3xl" />
      <div aria-hidden className="absolute -bottom-40 -left-24 size-80 rounded-full bg-brand-light/10 blur-3xl" />

      <div className="container-site relative grid items-center gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div className="text-center lg:text-left">
          <Image
            src="/img/logo.svg"
            alt="Vench"
            width={150}
            height={32}
            className="mx-auto mb-6 h-8 w-auto lg:mx-0"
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

          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted lg:mx-0">
            <strong className="font-semibold text-ink">VENCH</strong> est une plateforme réalisée par différents
            acteurs de la presse judiciaire. Elle référence les ventes aux enchères immobilières et judiciaires sur
            l’intégralité du territoire français et regroupe le plus grand nombre d’enchères publiques possibles.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            <Link href="/ventes" className="btn-primary rounded-full px-6 py-3">
              Découvrir les ventes
            </Link>
            <Link href="/guide" className="btn rounded-full px-6 py-3 text-ink hover:text-brand">
              Comment ça marche ?
            </Link>
          </div>
        </div>

        <ul className="grid gap-5 sm:grid-cols-2 sm:pb-8">
          {atouts.map((a, i) => (
            <li
              key={a.icone}
              className={`reveal group relative overflow-hidden rounded-2xl border border-line/70 bg-white p-6 shadow-[0_8px_24px_-16px_rgb(0_0_0/0.2)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_-16px_rgb(239_125_0/0.35)] ${
                i % 2 === 1 ? "sm:translate-y-8 sm:hover:translate-y-7" : ""
              }`}
              style={{ "--reveal-index": i } as React.CSSProperties}
            >
              <span
                aria-hidden
                className="absolute top-3 right-5 font-display text-6xl font-bold text-brand/10 transition-colors duration-300 group-hover:text-brand/20"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <Image src={`/img/icons/${a.icone}.svg`} alt="" width={56} height={56} className="relative mb-5 size-14" />
              <p className="relative font-display text-3xl font-bold">{a.titre}</p>
              <p className="relative mt-1 text-muted">{a.texte}</p>
              <span
                aria-hidden
                className="absolute bottom-0 left-0 h-1 w-12 rounded-r-full bg-gradient-to-r from-brand to-brand-light transition-all duration-500 group-hover:w-full"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
