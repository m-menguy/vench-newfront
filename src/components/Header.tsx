"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { navigation, site } from "@/lib/site";

export function Header() {
  const pathname = usePathname();
  const [ouvert, setOuvert] = useState(false);

  const estActif = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur">
      <div className="container-site flex h-24 items-center gap-8">
        <Link href="/" className="flex shrink-0 flex-col items-center" onClick={() => setOuvert(false)}>
          <Image src="/img/logo.svg" alt="Vench" width={169} height={36} priority className="h-9 w-auto" />
          <span className="mt-1.5 hidden max-w-44 text-center text-[10px] leading-tight text-muted sm:block">
            {site.baseline}
          </span>
        </Link>

        <nav className="hidden flex-1 lg:block" aria-label="Navigation principale">
          <ul className="flex items-center gap-7">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={estActif(item.href) ? "page" : undefined}
                  className={`text-[15px] font-semibold transition-colors hover:text-brand ${
                    estActif(item.href) ? "text-brand" : "text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/deposer-une-annonce"
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-5 py-2.5 text-[15px] font-semibold text-ink transition-colors hover:bg-brand/15"
              >
                <IconePlus />
                Déposer une annonce
              </Link>
            </li>
          </ul>
        </nav>

        <div className="hidden items-center gap-6 font-display lg:flex">
          <span aria-hidden className="h-10 w-px bg-line" />
          <Link
            href="/mon-compte"
            className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-ink transition-colors hover:text-brand"
          >
            <IconeCompte />
            Mon compte
          </Link>
          <Link
            href="/abonnement"
            className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-brand-light"
          >
            S&apos;abonner
          </Link>
        </div>

        <button
          type="button"
          className="ml-auto rounded-md p-2 lg:hidden"
          aria-expanded={ouvert}
          aria-controls="menu-mobile"
          aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"}
          onClick={() => setOuvert((o) => !o)}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {ouvert ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {ouvert && (
        <nav id="menu-mobile" className="border-t border-line bg-white lg:hidden" aria-label="Navigation mobile">
          <ul className="container-site flex flex-col py-3">
            {[{ href: "/", label: "Accueil" }, ...navigation, { href: "/faq", label: "Foire aux questions" }].map(
              (item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOuvert(false)}
                    className="block py-2.5 font-semibold hover:text-brand"
                  >
                    {item.label}
                  </Link>
                </li>
              ),
            )}
            <li className="mt-3 flex flex-wrap gap-2">
              <Link href="/mon-compte" onClick={() => setOuvert(false)} className="btn-outline">
                Mon compte
              </Link>
              <Link href="/abonnement" onClick={() => setOuvert(false)} className="btn-primary">
                S&apos;abonner
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

function IconePlus() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" aria-hidden>
      <path d="M12 4v16M4 12h16" />
    </svg>
  );
}

function IconeCompte() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <circle cx="12" cy="7" r="5" />
      <path d="M2 23c0-6 4.5-9 10-9s10 3 10 9z" />
    </svg>
  );
}
