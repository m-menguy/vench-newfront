import Image from "next/image";
import Link from "next/link";

import { footerLinks, site } from "@/lib/site";

type Lien = { href: string; label: string };

function LienFooter({ href, label }: Lien) {
  const externe = href.startsWith("http");
  const classes = "group inline-flex items-center gap-1 transition-colors hover:text-white";
  const contenu = (
    <>
      {label}
      {externe && (
        <svg
          viewBox="0 0 24 24"
          className="size-3 opacity-0 transition-opacity group-hover:opacity-60"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          aria-hidden
        >
          <path d="M7 17L17 7M9 7h8v8" />
        </svg>
      )}
    </>
  );
  return externe ? (
    <a href={href} target="_blank" rel="noopener" className={classes}>
      {contenu}
    </a>
  ) : (
    <Link href={href} className={classes}>
      {contenu}
    </Link>
  );
}

function Colonne({ titre, liens }: { titre: string; liens: Lien[] }) {
  return (
    <nav aria-label={titre}>
      <p className="mb-4 font-display text-xs font-semibold tracking-widest text-brand uppercase">{titre}</p>
      <ul className="space-y-2.5 text-sm">
        {liens.map((l) => (
          <li key={l.label}>
            <LienFooter {...l} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="relative isolate overflow-hidden bg-ink text-white/60">
      <div aria-hidden className="absolute -top-40 -left-40 -z-10 size-[30rem] rounded-full bg-brand/15 blur-3xl" />

      <div className="container-site grid gap-12 py-12 sm:py-16 lg:grid-cols-[1.2fr_2fr] lg:gap-16">
        <div>
          <Image src="/img/logo-bg-noir.svg" alt="Vench" width={516} height={110} className="h-9 w-auto" />
          <p className="mt-5 max-w-sm text-sm leading-relaxed">
            {site.baseline}. Une plateforme réalisée par des acteurs de la presse judiciaire.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/deposer-une-annonce" className="btn-primary rounded-full">
              Déposer une annonce
            </Link>
            <Link
              href="/contact"
              className="btn rounded-full border border-white/15 text-white transition-colors hover:border-brand hover:text-brand"
            >
              Nous contacter
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          <Colonne titre="Découvrir" liens={footerLinks.decouvrir} />
          <Colonne titre="Professionnels" liens={footerLinks.pros} />
          <Colonne titre="Presse partenaire" liens={footerLinks.partenairesPresse} />
          <Colonne titre="Partenaires métier" liens={footerLinks.partenairesMetier} />
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-site flex flex-col items-center gap-4 py-6 text-xs sm:flex-row sm:justify-between">
          <p>© Vench — Tous droits réservés</p>
          <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            {footerLinks.vench.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
