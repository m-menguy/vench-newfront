import Link from "next/link";

import { JsonLd } from "@/components/JsonLd";
import { filAriane, type Miette } from "@/lib/seo";

export function PageHeading({
  titre,
  sousTitre,
  miettes = [],
  image = "/img/entete-default.jpg",
}: {
  titre: string;
  sousTitre?: string;
  miettes?: Miette[];
  image?: string;
}) {
  return (
    <section className="relative bg-ink bg-cover bg-center text-white" style={{ backgroundImage: `url(${image})` }}>
      <JsonLd donnees={filAriane(miettes)} />
      <div className="absolute inset-0 bg-black/60" />
      <div className="container-site relative pt-32 pb-12">
        <nav aria-label="Fil d'Ariane" className="mb-3 text-sm text-white/70">
          <ol className="flex flex-wrap gap-1">
            <li>
              <Link href="/" className="hover:text-brand">
                Accueil
              </Link>
            </li>
            {miettes.map((m) => (
              <li key={m.label} className="before:mr-1 before:content-['/']">
                {m.href ? (
                  <Link href={m.href} className="hover:text-brand">
                    {m.label}
                  </Link>
                ) : (
                  <span className="text-white">{m.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="text-3xl font-bold sm:text-4xl">{titre}</h1>
        {sousTitre && <p className="mt-2 text-white/80">{sousTitre}</p>}
      </div>
    </section>
  );
}
