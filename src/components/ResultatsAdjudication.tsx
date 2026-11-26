import Link from "next/link";

import { VisuelVente } from "@/components/selection/VisuelVente";
import { titreCarte } from "@/components/VenteCard";
import { formatPrix } from "@/lib/format";
import { formatEuros, prixDAppel, prixFormule } from "@/lib/offres";
import type { Vente } from "@/lib/types";

/** Accueil : mise en avant des résultats d'adjudication, puis encart des formules. */
export function ResultatsAdjudication({ exemple }: { exemple?: Vente }) {
  return (
    <section className="bg-[#faf8f6] py-16 lg:py-20">
      <div className="container-site">
        <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-[1fr_17.5rem] lg:gap-16">
          <div>
            <p className="text-xs font-semibold text-brand-dark">Résultats d&apos;adjudication</p>
            <h2 className="section-title mt-2">Sachez à quel prix ça part</h2>
            <p className="mt-4 leading-relaxed text-ink/80">
              Après chaque audience, l&apos;équipe Vench relève le résultat auprès des avocats, des greffes et des
              tribunaux : le prix d&apos;adjudication, ou la raison pour laquelle le bien n&apos;a pas été vendu. 85 %
              des résultats sont en ligne sous 3 jours ; pour les autres, le bouton « Demande de résultat » accélère la
              démarche.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
              <Link
                href="/resultats"
                className="rounded-md border border-ink/30 bg-white px-5 py-2.5 text-sm font-semibold transition-colors hover:border-brand hover:text-brand"
              >
                Voir les résultats
              </Link>
            </div>
          </div>

          {exemple?.prixAdjudication !== undefined && (
            <article className="group relative mx-auto w-full max-w-72 overflow-hidden rounded-xl border border-line/80 bg-white transition-shadow hover:shadow-[0_14px_30px_-18px_rgb(15_23_42/0.3)] lg:max-w-none">
              <VisuelVente vente={exemple} favori={false} />
              <div className="p-4">
                <h3 className="line-clamp-2 text-[15px] leading-snug font-bold">
                  <Link
                    href={`/ventes/${exemple.slug}`}
                    className="after:absolute after:inset-0 group-hover:text-brand"
                  >
                    {titreCarte(exemple)}
                  </Link>
                </h3>
                <p className="mt-1.5 truncate text-sm text-muted">
                  {exemple.ville} ({exemple.departementCode})
                </p>
                <div className="mt-3 border-t border-line/70 pt-3">
                  <p className="text-xs font-semibold text-[#1f7a4a]">Prix d&apos;adjudication</p>
                  <p className="mt-0.5 text-3xl leading-tight font-bold text-[#1f7a4a]">
                    {formatPrix(exemple.prixAdjudication)}
                  </p>
                  <p className="mt-1.5 text-sm text-muted">
                    Mise à prix {formatPrix(exemple.miseAPrix)}
                    {exemple.prixAdjudication > exemple.miseAPrix && (
                      <span className="ml-1.5 font-semibold text-ink">
                        +{Math.round(((exemple.prixAdjudication - exemple.miseAPrix) / exemple.miseAPrix) * 100)} %
                      </span>
                    )}
                  </p>
                </div>
              </div>
            </article>
          )}
        </div>

        <div className="mx-auto mt-14 flex max-w-5xl flex-col gap-6 rounded-2xl bg-brand-soft px-6 py-8 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <p className="font-serif text-2xl leading-tight font-bold">
              Les ventes de votre département dès {formatEuros(prixDAppel)} par mois
            </p>
            <p className="mt-2 text-sm text-muted">
              Avec les résultats (formule Investisseur) dès{" "}
              {formatEuros(prixFormule("investisseur", "departement", "mois"))}, ou toute la France. Au mois sans
              engagement, ou à l&apos;année pour payer moins.
            </p>
          </div>
          <Link href="/abonnement" className="btn-primary shrink-0 px-7 py-3.5 text-base">
            Voir les formules
          </Link>
        </div>
      </div>
    </section>
  );
}
