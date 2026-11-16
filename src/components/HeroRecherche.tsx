import Link from "next/link";

import { FormulaireRecherche } from "@/components/filtres/FormulaireRecherche";
import { typesDeBien } from "@/data/referentiel";
import { formatPrix } from "@/lib/format";
import { formatEuros, prixDAppel } from "@/lib/offres";
import { chiffresCles } from "@/lib/site";

const nombre = new Intl.NumberFormat("fr-FR");
const plafonds = [50_000, 100_000, 150_000, 200_000, 300_000, 500_000];
const garanties = ["La source de chaque annonce", "Les documents transmis par l'avocat", "Les résultats des ventes passées"];

const etiquette = "mb-1.5 block text-xs font-semibold text-ink";
const champ =
  "h-11 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20";

/** Hero de la page d'accueil : promesse, chiffres clés et recherche rapide. */
export function HeroRecherche() {
  return (
    <section className="border-b border-line/70 bg-[#faf8f6]">
      <div className="container-site pt-12 pb-12 lg:pt-16 lg:pb-14">
        <h1 className="max-w-[50rem] font-display text-[2rem] leading-[1.15] font-bold tracking-tight text-ink sm:text-4xl lg:text-[2.9rem]">
          La plateforme qui publie le plus de ventes aux enchères immobilières judiciaires en France, et leurs résultats.
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
          Plus de {nombre.format(Math.floor(chiffresCles.ventesAVenir / 100) * 100)} ventes à venir dans{" "}
          {chiffresCles.tribunaux} tribunaux, {nombre.format(chiffresCles.resultats)} résultats d&apos;adjudication et
          les frais calculés pour chaque bien.
        </p>

        <FormulaireRecherche className="mt-9 max-w-5xl">
          <div className="grid gap-3 rounded-xl border border-line/80 bg-white p-3 shadow-[0_12px_30px_-20px_rgb(15_23_42/0.25)] sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_auto] lg:items-end">
            <label className="sm:col-span-2 lg:col-span-1">
              <span className={etiquette}>Où ?</span>
              <input name="q" placeholder="Département, ville ou tribunal" className={`${champ} placeholder:text-muted`} />
            </label>
            <label>
              <span className={etiquette}>Type de bien</span>
              <select name="type" defaultValue="" className={champ}>
                <option value="">Tous les biens</option>
                {typesDeBien.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className={etiquette}>Mise à prix maximum</span>
              <select name="prixMax" defaultValue="" className={champ}>
                <option value="">Indifférent</option>
                {plafonds.map((p) => (
                  <option key={p} value={p}>
                    {formatPrix(p)}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="btn-primary h-11 px-6 sm:col-span-2 lg:col-span-1">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
                <circle cx="11" cy="11" r="6.5" />
                <path d="M20 20l-4-4" />
              </svg>
              Voir les ventes
            </button>
          </div>
        </FormulaireRecherche>

        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
          {garanties.map((g) => (
            <li key={g} className="flex items-center gap-2">
              <svg viewBox="0 0 24 24" className="size-3.5 text-brand" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden>
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
              {g}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted">
          Les ventes de votre département dès {formatEuros(prixDAppel)} par mois ·{" "}
          <Link
            href="/abonnement"
            className="font-semibold text-ink underline decoration-brand/50 underline-offset-4 transition-colors hover:text-brand"
          >
            Voir les formules
          </Link>
        </p>
      </div>
    </section>
  );
}
