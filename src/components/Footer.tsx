import Image from "next/image";
import Link from "next/link";

import { footerLinks } from "@/lib/site";

type Lien = { href: string; label: string };

function Colonne({ titre, liens }: { titre: string; liens: readonly Lien[] }) {
  return (
    <nav aria-label={titre}>
      <p className="mb-4 font-display text-sm font-semibold text-white/50">{titre}</p>
      <ul className="space-y-2.5 text-[0.95rem] text-white">
        {liens.map((l) => (
          <li key={l.label}>
            <Link href={l.href} className="transition-colors hover:text-brand">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="bg-ink text-white/60">
      <div className="container-site grid gap-12 py-12 sm:py-14 lg:grid-cols-[1fr_3fr] lg:gap-12">
        <div>
          <Link href="/" aria-label="Vench, accueil">
            <Image src="/img/logo-bg-noir.svg" alt="Vench" width={516} height={110} className="h-7 w-auto" />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            Les ventes aux enchères immobilières judiciaires de France, et leurs résultats.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
          <Colonne titre="Ventes" liens={footerLinks.ventes} />
          <Colonne titre="Comprendre" liens={footerLinks.comprendre} />
          <Colonne titre="Professionnels" liens={footerLinks.pros} />
          <Colonne titre="Vench" liens={footerLinks.vench} />
        </div>
      </div>

      <div className="container-site">
        <div className="flex flex-col items-center gap-4 border-t border-white/15 py-6 text-xs sm:flex-row sm:justify-center sm:gap-6">
          <p>© 2026 Vench</p>
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {footerLinks.legal.map((l) => (
              <li key={l.label}>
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
