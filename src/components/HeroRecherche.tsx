import { FiltreBudget, FiltreTribunal, FiltreTypes } from "@/components/filtres/Filtres";
import { FormulaireRecherche } from "@/components/filtres/FormulaireRecherche";

/** Hero de la page d'accueil : accroche + barre de recherche. */
export function HeroRecherche() {
  return (
    <section className="relative isolate bg-ink text-white">
      {/* Fond : photo très atténuée (dans un calque masqué pour ne pas couper les menus) */}
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20 mix-blend-luminosity"
          style={{ backgroundImage: "url(/img/entete-vente.jpg)" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/85 to-ink" />
      </div>

      <div className="container-site pt-36 pb-20 text-center lg:pt-44 lg:pb-28">
        <h1 className="mx-auto max-w-4xl font-display text-4xl leading-[1.1] font-bold sm:text-5xl lg:text-6xl">
          Trouvez votre bien immobilier{" "}
          <span className="bg-gradient-to-r from-brand to-brand-light bg-clip-text text-transparent">aux enchères</span>
        </h1>
        <p className="mx-auto mt-6 text-lg text-white/70 lg:whitespace-nowrap">
          Toutes les ventes judiciaires de France, référencées par la presse judiciaire et certifiées auprès de l&apos;avocat.
        </p>

        <FormulaireRecherche className="mx-auto mt-10 max-w-5xl text-left">
          <div className="flex flex-col gap-1 rounded-2xl bg-white p-2 text-ink shadow-[0_24px_60px_-20px_rgb(0_0_0/0.6)] lg:flex-row lg:items-center">
            <label className="flex flex-1 items-center gap-3 px-4 py-2">
              <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
                <circle cx="12" cy="9.5" r="2.5" />
              </svg>
              <span className="sr-only">Localisation</span>
              <input
                name="q"
                placeholder="Ville, code postal, référence…"
                className="w-full bg-transparent py-1.5 text-base outline-none placeholder:text-muted"
              />
            </label>
            <span aria-hidden className="hidden h-8 w-px bg-line lg:block" />
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-3 lg:flex">
              <FiltreTypes />
              <FiltreBudget />
              <FiltreTribunal aligne="droite" />
            </div>
            <button type="submit" className="btn-primary rounded-xl px-6 py-3.5 text-base">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              Rechercher
            </button>
          </div>
        </FormulaireRecherche>
      </div>
    </section>
  );
}
