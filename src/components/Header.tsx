"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { navigation } from "@/lib/site";

const lien = "text-ink/70 transition-colors hover:text-ink";

export function Header() {
  const pathname = usePathname();
  const [ouvert, setOuvert] = useState(false);

  const estActif = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    // Barre flottante superposée au bandeau de tête : la marge négative la retire du flux,
    // les bandeaux (PageHeading, HeroRecherche) prévoient la place en haut.
    <header className="pointer-events-none sticky top-0 z-40 -mb-[5.25rem] pt-3">
      <div className="container-site">
        <div className="pointer-events-auto relative rounded-2xl bg-[#fdecda]/85 shadow-[0_14px_34px_-16px_rgb(239_125_0/0.45)] ring-1 ring-brand/25 backdrop-blur-md">
          {/* Filet orange en dégradé sous la barre */}
          <span
            aria-hidden
            className="absolute inset-x-6 bottom-0 h-0.5 rounded-full bg-gradient-to-r from-transparent via-brand to-transparent"
          />
          <div className="flex h-[4.5rem] items-center gap-10 pr-3 pl-6">
            <Link href="/" className="shrink-0" onClick={() => setOuvert(false)}>
              <Image
                src="/img/logo.svg"
                alt="Vench"
                width={169}
                height={36}
                priority
                className="h-7 w-auto"
              />
            </Link>

            <nav className="hidden flex-1 justify-center lg:flex" aria-label="Navigation principale">
              <ul className="flex items-center gap-10 xl:gap-12">
                {navigation.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={estActif(item.href) ? "page" : undefined}
                      className={`relative block py-2 text-sm whitespace-nowrap after:absolute after:-bottom-0.5 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-brand after:transition-transform after:duration-300 ${
                        estActif(item.href) ? "font-medium text-ink after:scale-100" : `${lien} after:scale-0`
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="hidden items-center gap-7 lg:flex">
              <Link href="/deposer-une-annonce" className={`text-sm whitespace-nowrap ${lien}`}>
                Déposer une annonce
              </Link>
              <Link href="/mon-compte" className={`text-sm whitespace-nowrap ${lien}`}>
                Mon compte
              </Link>
              <Link
                href="/abonnement"
                className="rounded-xl bg-brand px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-light"
              >
                S&apos;abonner
              </Link>
            </div>

            <button
              type="button"
              className="ml-auto rounded-md p-2 text-ink lg:hidden"
              aria-expanded={ouvert}
              aria-controls="menu-mobile"
              aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"}
              onClick={() => setOuvert((o) => !o)}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                {ouvert ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>

          {ouvert && (
            <nav id="menu-mobile" className="border-t border-brand/15 px-6 pt-2 pb-5 lg:hidden" aria-label="Navigation mobile">
              <ul className="flex flex-col">
                {[{ href: "/", label: "Accueil" }, ...navigation, { href: "/faq", label: "Foire aux questions" }].map(
                  (item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setOuvert(false)}
                        className={`flex items-center gap-2 py-2.5 ${lien}`}
                      >
                        {item.label}
                        {(item.href === "/" ? pathname === "/" : estActif(item.href)) && (
                          <span aria-hidden className="size-1.5 rounded-full bg-brand" />
                        )}
                      </Link>
                    </li>
                  ),
                )}
                <li className="mt-3 flex flex-wrap gap-2">
                  <Link
                    href="/mon-compte"
                    onClick={() => setOuvert(false)}
                    className="rounded-xl border border-ink/20 px-4 py-2 text-sm font-medium text-ink hover:bg-white/60"
                  >
                    Mon compte
                  </Link>
                  <Link
                    href="/abonnement"
                    onClick={() => setOuvert(false)}
                    className="rounded-xl bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-light"
                  >
                    S&apos;abonner
                  </Link>
                </li>
              </ul>
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
