import Image from "next/image";
import Link from "next/link";

const etapes = [
  {
    titre: "Recherche de bien",
    icone: "picto-etape-recherche",
    points: [
      "Trouver une opportunité",
      "Visiter le bien choisi",
      "Consulter les documents transmis par l'avocat poursuivant (cahier des conditions de vente, diagnostics…)",
    ],
  },
  {
    titre: "Financement du projet",
    icone: "picto-etape-financement",
    points: [
      "Simuler les frais préalables",
      "Connaître sa capacité financière (prêt, fonds propres)",
      "Prévoir les fonds pour les chèques bancaires",
    ],
  },
  {
    titre: "Préparation de la vente",
    icone: "picto-etape-preparation",
    points: ["Trouver un avocat représentant", "Préparer les documents", "Fixer son prix maximum"],
  },
  {
    titre: "Achat du bien",
    icone: "picto-etape-achat",
    points: ["Participer à l'audience de vente", "Délai de surenchère de 10 jours", "Payer le bien"],
  },
];

/** Parcours d'achat aux enchères : frise horizontale (desktop) / verticale (mobile). */
export function Parcours() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white via-brand-soft/60 to-white py-20">
      <div className="container-site">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-2 font-display text-sm font-semibold tracking-widest text-brand uppercase">
            Le parcours d&apos;achat
          </p>
          <h2 className="section-title">Toutes les étapes pour acheter votre bien immobilier aux enchères</h2>
        </div>

        <ol className="relative grid gap-10 lg:grid-cols-5 lg:gap-6">
          {/* Fil conducteur : horizontal sur desktop, vertical sur mobile */}
          <span
            aria-hidden
            className="absolute top-11 right-[10%] left-[10%] hidden h-1 rounded-full bg-gradient-to-r from-brand/15 via-brand/60 to-brand lg:block"
          />
          <span
            aria-hidden
            className="absolute top-11 bottom-11 left-11 w-1 -translate-x-1/2 rounded-full bg-gradient-to-b from-brand/15 via-brand/60 to-brand lg:hidden"
          />

          {etapes.map((e, i) => (
            <li
              key={e.titre}
              className="reveal group relative flex gap-5 lg:flex-col lg:items-center lg:gap-0 lg:text-center"
              style={{ "--reveal-index": i } as React.CSSProperties}
            >
              <div className="relative shrink-0">
                <div className="flex size-22 items-center justify-center rounded-full bg-white shadow-[0_8px_24px_-8px_rgb(239_125_0/0.35)] ring-4 ring-white transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105">
                  <Image src={`/img/icons/${e.icone}.svg`} alt="" width={72} height={72} className="size-18" />
                </div>
                <span className="absolute -top-1 -right-1 flex size-7 items-center justify-center rounded-full bg-brand font-display text-xs font-bold text-white ring-4 ring-white">
                  {i + 1}
                </span>
              </div>

              <div className="pt-2 lg:pt-6">
                <p className="font-display text-xs font-semibold tracking-wider text-brand uppercase">Étape {i + 1}</p>
                <h3 className="mt-1 mb-3 text-lg font-bold">{e.titre}</h3>
                <ul className="space-y-2 text-left text-sm text-muted">
                  {e.points.map((p) => (
                    <li key={p} className="flex gap-2">
                      <svg
                        viewBox="0 0 20 20"
                        className="mt-0.5 size-4 shrink-0 text-brand"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        aria-hidden
                      >
                        <path d="M5 10.5l3 3 7-7" />
                      </svg>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}

          {/* Arrivée */}
          <li
            className="reveal relative flex gap-5 lg:flex-col lg:items-center lg:gap-0 lg:text-center"
            style={{ "--reveal-index": etapes.length } as React.CSSProperties}
          >
            <div className="relative shrink-0">
              <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-brand/30 [animation-duration:2.5s]" />
              <div className="relative flex size-22 items-center justify-center rounded-full bg-brand shadow-lg ring-4 ring-white">
                <svg viewBox="0 0 24 24" className="size-10 text-white" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
                </svg>
              </div>
            </div>
            <div className="pt-2 lg:pt-6">
              <p className="font-display text-xs font-semibold tracking-wider text-brand uppercase">Arrivée</p>
              <h3 className="mt-1 mb-4 text-lg font-bold">Vous êtes propriétaire !</h3>
              <Link href="/faq" className="btn-primary rounded-full">
                Foire aux questions
              </Link>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}
