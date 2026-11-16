import Link from "next/link";

import { JsonLd } from "@/components/JsonLd";
import { formatPrix } from "@/lib/format";
import { filAriane } from "@/lib/seo";
import { chiffresCles } from "@/lib/site";
import type { Compteur, Zone } from "@/lib/territoires";

export { SelectSousZone } from "@/components/filtres/SelectSousZone";

const nombre = new Intl.NumberFormat("fr-FR");
const pluriel = (n: number, mot: string) => `${nombre.format(n)} ${mot}${n > 1 ? "s" : ""}`;
const SOURCE = "Chaque annonce indique sa source : l'avocat qui conduit la vente et le journal qui l'a publiée.";

/** Fil d'Ariane, titre et introduction : génériques, ou propres à la région, au département ou à la commune. */
export function EnTete({ zone }: { zone?: Zone }) {
  const miettes = zone?.miettes ?? [{ label: "Ventes à venir" }];
  const ventes = zone?.ventesZone ?? [];
  const prixMin = ventes.length ? Math.min(...ventes.map((v) => v.miseAPrix)) : undefined;
  const tribunaux = zone?.tribunaux.liste ?? [];

  return (
    <>
      <JsonLd donnees={filAriane(miettes)} />
      <nav aria-label="Fil d'Ariane" className="text-xs text-muted">
        <ol className="flex flex-wrap gap-1">
          <li>
            <Link href="/" className="hover:text-brand">
              Accueil
            </Link>
          </li>
          {miettes.map((m) => (
            <li key={m.label} className="before:mr-1 before:content-['›']">
              {m.href ? (
                <Link href={m.href} className="hover:text-brand">
                  {m.label}
                </Link>
              ) : (
                <span className="text-ink">{m.label}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>

      <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
        Ventes aux enchères immobilières {zone ? zone.complement : "à venir"}
      </h1>

      <p className="mt-2 max-w-3xl text-muted">
        {!zone ? (
          <>
            {nombre.format(chiffresCles.ventesAVenir)} ventes dans {chiffresCles.tribunaux} tribunaux judiciaires, mises
            à jour chaque jour. {SOURCE}
          </>
        ) : ventes.length === 0 ? (
          <>
            Aucune vente à venir {zone.complement} pour le moment. Créez une alerte pour être prévenu dès la publication
            d&apos;une annonce.
          </>
        ) : (
          <>
            {pluriel(ventes.length, "vente")} à venir {zone.complement}
            {tribunaux.length === 1
              ? `, au ${tribunaux[0].label.replace(/^TJ/, "tribunal judiciaire")}`
              : tribunaux.length > 1 && `, dans ${tribunaux.length} tribunaux judiciaires`}
            {prixMin !== undefined &&
              (ventes.length === 1
                ? `, mise à prix de ${formatPrix(prixMin)}`
                : `, mises à prix à partir de ${formatPrix(prixMin)}`)}
            . {SOURCE}
          </>
        )}
      </p>
    </>
  );
}

function Ligne({ c }: { c: Compteur }) {
  return (
    <li>
      <Link href={c.href} className="group flex items-baseline justify-between gap-3 py-1.5 text-sm">
        <span className="text-ink/85 group-hover:text-brand">{c.label}</span>
        <span className={`shrink-0 text-xs ${c.n > 0 ? "text-muted" : "text-ink/30"}`}>{pluriel(c.n, "vente")}</span>
      </Link>
    </li>
  );
}

/** Bas de page territorial : tribunal(aux), communes ou départements, et zones voisines. */
export function Alentours({ zone }: { zone: Zone }) {
  return (
    <section
      aria-label="Autour de cette zone"
      className="mt-14 grid gap-10 border-t border-line/70 pt-10 md:grid-cols-3"
    >
      <div>
        <h2 className="font-display text-lg font-bold">{zone.tribunaux.titre}</h2>
        {zone.tribunaux.liste.length > 0 ? (
          <ul className="mt-3 divide-y divide-line/60">
            {zone.tribunaux.liste.map((c) => (
              <Ligne key={c.href} c={c} />
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-muted">Aucune audience programmée pour le moment.</p>
        )}
        <Link
          href="/calendrier"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-dark hover:text-brand"
        >
          Calendrier des audiences <span aria-hidden>→</span>
        </Link>
      </div>

      {zone.colonnes.map((col) => (
        <div key={col.titre}>
          <h2 className="font-display text-lg font-bold">{col.titre}</h2>
          {col.liste.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Aucune vente à venir pour le moment.</p>
          ) : col.pastilles ? (
            <ul className="mt-3 flex flex-wrap gap-2">
              {col.liste.map((c) => (
                <li key={c.href}>
                  <Link
                    href={c.href}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-sm transition-colors hover:border-brand hover:text-brand"
                  >
                    {c.label}
                    <span className="text-xs text-muted">{c.n}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="mt-3 divide-y divide-line/60">
              {col.liste.slice(0, 8).map((c) => (
                <Ligne key={c.href} c={c} />
              ))}
            </ul>
          )}
        </div>
      ))}
    </section>
  );
}
