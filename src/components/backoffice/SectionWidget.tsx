"use client";

import { useState } from "react";

import { Badge, carte, Picto, pictos } from "@/components/backoffice/ui";

const ventesExemple = [
  {
    titre: "Maison 4 pièces · Libourne",
    detail: "Audience le 11/12/2026 · Mise à prix 85 000 €",
  },
  {
    titre: "Appartement T3 · Bordeaux",
    detail: "Audience le 08/01/2027 · Mise à prix 120 000 €",
  },
  {
    titre: "Local commercial · Sainte-Foy-la-Grande",
    detail: "Audience le 13/11/2026 · Mise à prix 25 000 €",
  },
];

const etapes = [
  { titre: "Copiez le code", texte: "En bas de cette section." },
  {
    titre: "Collez-le sur votre site",
    texte:
      "Là où les ventes doivent s'afficher (ou transmettez-le à votre webmaster).",
  },
  {
    titre: "Vos ventes s'affichent",
    texte: "Elles se mettent à jour automatiquement.",
  },
];

/** Widget à installer sur le site du cabinet : couleur, aperçu et code à copier. */
export function SectionWidget({
  couleur,
  onCouleur,
  identifiant,
  actif,
}: {
  couleur: string;
  onCouleur: (couleur: string) => void;
  identifiant: string;
  actif: boolean;
}) {
  const [copie, setCopie] = useState(false);
  const code = `<div id="vench-ventes"></div>\n<script src="https://www.vench.fr/widget.js"\n  data-cabinet="${identifiant}"\n  data-couleur="${couleur}" async></script>`;
  const copier = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopie(true);
      setTimeout(() => setCopie(false), 2500);
    } catch {}
  };

  return (
    <section
      id="widget"
      className={`${carte} scroll-mt-24 p-5 sm:p-6`}
      aria-labelledby="widget-titre"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="widget-titre" className="text-lg font-bold">
          Widget
        </h2>
        {actif && (
          <Badge ton="vert">
            <Picto d={pictos.coche} className="size-3" />
            Actif
          </Badge>
        )}
      </div>
      <p className="mt-1 text-sm text-muted">
        Installez sur votre site un encadré qui affiche vos ventes à venir. Il
        se met à jour automatiquement à chaque nouvelle annonce sur Vench, sans
        rien à faire de votre côté.
      </p>

      <p className="mt-5 text-sm font-semibold">Comment ça marche</p>
      <ol className="mt-3 grid gap-4 sm:grid-cols-3">
        {etapes.map((e, i) => (
          <li key={e.titre} className="flex gap-2.5">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ink text-xs font-bold text-white">
              {i + 1}
            </span>
            <span className="text-sm">
              <span className="block font-semibold">{e.titre}</span>
              <span className="block text-xs text-muted">{e.texte}</span>
            </span>
          </li>
        ))}
      </ol>

      <div className="mt-6 grid gap-6 md:grid-cols-2 [&>*]:min-w-0">
        <div className="space-y-5">
          <div>
            <label
              htmlFor="widget-couleur"
              className="mb-1.5 block text-xs font-semibold"
            >
              Couleur personnalisée
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={couleur}
                onChange={(e) => onCouleur(e.target.value.toUpperCase())}
                aria-label="Choisir la couleur"
                className="h-10 w-12 cursor-pointer rounded-md border border-line bg-white p-1"
              />
              <input
                id="widget-couleur"
                name="widgetCouleur"
                value={couleur}
                onChange={(e) =>
                  /^#[0-9a-f]{0,6}$/i.test(e.target.value) &&
                  onCouleur(e.target.value.toUpperCase())
                }
                className="field max-w-36 font-mono uppercase"
              />
            </div>
            <p className="mt-1.5 text-xs text-muted">
              Celle de votre site, pour les boutons et les liens du widget. Le
              reste reprend la police de votre site.
            </p>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-semibold">
              Code à coller sur votre site
            </p>
            <pre className="overflow-x-auto rounded-lg bg-ink p-4 text-xs leading-relaxed text-white/90">
              <code>{code}</code>
            </pre>
            <button
              type="button"
              onClick={copier}
              className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-ink/20 bg-white px-3 py-1.5 text-sm font-semibold hover:border-brand hover:text-brand"
            >
              <Picto d={copie ? pictos.coche : pictos.copier} />
              {copie ? "Code copié" : "Copier le code"}
            </button>
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-xs font-semibold">Aperçu sur votre site</p>
          <div className="rounded-lg border border-line/70 bg-[#faf8f6] p-4">
            <div className="rounded-md border border-line/70 bg-white p-4">
              <div className="flex items-baseline justify-between">
                <p className="text-sm font-bold" style={{ color: couleur }}>
                  Nos ventes aux enchères
                </p>
                <span className="text-xs text-muted">
                  {ventesExemple.length} ventes
                </span>
              </div>
              <ul className="mt-3 divide-y divide-line/70">
                {ventesExemple.map((v) => (
                  <li key={v.titre} className="flex items-center gap-3 py-2.5">
                    <span className="h-9 w-12 shrink-0 rounded bg-[repeating-linear-gradient(135deg,var(--color-surface)_0_5px,white_5px_10px)]" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold">
                        {v.titre}
                      </span>
                      <span className="block truncate text-[0.7rem] text-muted">
                        {v.detail}
                      </span>
                    </span>
                    <span
                      className="rounded px-2 py-1 text-[0.7rem] font-semibold text-white"
                      style={{ background: couleur }}
                    >
                      Voir
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-right text-[0.65rem] text-muted">
                Propulsé par Vench
              </p>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-5 flex gap-2 rounded-lg bg-surface p-3 text-xs text-ink/75">
        <Picto d={pictos.info} className="mt-0.5 size-3.5" />
        Le widget affiche uniquement vos annonces visibles sur Vench. Les ventes
        passées disparaissent après l&apos;audience.
      </p>
    </section>
  );
}
