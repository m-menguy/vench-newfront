"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { chiffresCles, navigation, urlEspaceAvocats } from "@/lib/site";

// Témoin de connexion lisible côté client (cf. COOKIE_CONNECTE dans lib/session.ts)
const estConnecte = () => /(?:^|; )vench_connecte=/.test(document.cookie);
const sansAbonnement = () => () => {};

const boutonEspace =
  "inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-2 text-sm font-semibold whitespace-nowrap text-ink transition-colors hover:border-brand hover:text-brand aria-[current=page]:border-brand";

const lien = "text-ink/80 transition-colors hover:text-ink";
const nombre = new Intl.NumberFormat("fr-FR");

function Icone({ nom, className = "size-4" }: { nom: "recherche" | "calendrier"; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      {nom === "recherche" ? (
        <>
          <circle cx="11" cy="11" r="6.5" />
          <path d="M20 20l-4-4" />
        </>
      ) : (
        <>
          <rect x="4" y="5" width="16" height="15" rx="2" />
          <path d="M4 10h16M8 3v4M16 3v4" />
        </>
      )}
    </svg>
  );
}

/** Menu déroulant « Ventes à venir » : s'ouvre au survol ou au clic, se ferme au clic extérieur ou sur Échap. */
function MenuVentes({ actif }: { actif: boolean }) {
  const [ouvert, setOuvert] = useState(false);
  const racine = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (!ouvert) return;
    const clicExterieur = (e: PointerEvent) => {
      if (!racine.current?.contains(e.target as Node)) setOuvert(false);
    };
    const echap = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(false);
    document.addEventListener("pointerdown", clicExterieur);
    document.addEventListener("keydown", echap);
    return () => {
      document.removeEventListener("pointerdown", clicExterieur);
      document.removeEventListener("keydown", echap);
    };
  }, [ouvert]);

  return (
    <li ref={racine} className="relative" onMouseEnter={() => setOuvert(true)} onMouseLeave={() => setOuvert(false)}>
      <button
        type="button"
        aria-expanded={ouvert}
        aria-controls="sous-menu-ventes"
        onClick={() => setOuvert((o) => !o)}
        className={`flex items-center gap-1 py-2 text-sm whitespace-nowrap ${
          ouvert ? "font-medium text-brand" : actif ? "font-medium text-ink" : lien
        }`}
      >
        Ventes à venir
        <svg
          viewBox="0 0 24 24"
          className={`size-3.5 transition-transform ${ouvert ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {/* pt-3 : zone tampon pour garder le survol entre le bouton et le panneau */}
      <div id="sous-menu-ventes" hidden={!ouvert} className="absolute top-full -left-4 z-50 pt-3">
        <div className="w-80 rounded-xl border border-line/70 bg-white p-2 shadow-[0_18px_40px_-16px_rgb(15_23_42/0.25)]">
          <ul>
            {navigation.ventes.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOuvert(false)}
                  className="flex gap-3 rounded-lg p-3 transition-colors hover:bg-brand-soft"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
                    <Icone nom={item.icone} />
                  </span>
                  <span>
                    <span className="block text-sm font-medium text-ink">{item.label}</span>
                    <span className="mt-0.5 block text-xs text-muted">{item.description}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mx-3 mt-1 border-t border-line/70 pt-3 pb-1.5 text-xs text-muted">
            {nombre.format(chiffresCles.ventesAVenir)} ventes à venir, mises à jour chaque jour
          </p>
        </div>
      </div>
    </li>
  );
}

export function Header() {
  const pathname = usePathname();
  const connecte = useSyncExternalStore(sansAbonnement, estConnecte, () => false);
  const [ouvert, setOuvert] = useState(false);

  const estActif = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const ventesActif = navigation.ventes.some((item) => estActif(item.href));

  const lienActif = (actif: boolean) =>
    `relative block py-2 text-sm whitespace-nowrap after:absolute after:-bottom-0.5 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-brand ${
      actif ? "font-medium text-ink after:scale-100" : `${lien} after:scale-0`
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-white">
      <div className="container-site">
        <div className="flex h-16 items-center gap-10">
          <Link href="/" className="shrink-0" onClick={() => setOuvert(false)}>
            <Image src="/img/logo.svg" alt="Vench" width={169} height={36} priority className="h-6 w-auto" />
          </Link>

          <nav className="hidden flex-1 xl:block" aria-label="Navigation principale">
            <ul className="flex items-center gap-8">
              <MenuVentes actif={ventesActif} />
              {navigation.liens.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={estActif(item.href) ? "page" : undefined}
                    className={lienActif(estActif(item.href))}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden items-center gap-2 xl:flex">
            <Link
              href="/mon-compte"
              aria-current={estActif("/mon-compte") ? "page" : undefined}
              className={boutonEspace}
            >
              <svg
                viewBox="0 0 24 24"
                className="size-4 text-brand"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21a8 8 0 0 1 16 0" />
              </svg>
              Espace abonné
              {connecte && <span className="size-1.5 rounded-full bg-brand" aria-label="(connecté)" />}
            </Link>
            <a href={`${urlEspaceAvocats}/connexion`} className={boutonEspace}>
              <svg
                viewBox="0 0 24 24"
                className="size-4 text-brand"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden
              >
                <path d="M12 3v18M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0zM8 21h8" />
              </svg>
              Espace avocats
            </a>
            <Link
              href="/abonnement"
              className="rounded-md bg-brand px-4 py-2 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-brand-dark"
            >
              S&apos;abonner
            </Link>
          </div>

          <button
            type="button"
            className="ml-auto rounded-md p-2 text-ink xl:hidden"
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
      </div>

      {ouvert && (
        <nav id="menu-mobile" className="border-t border-line/70 xl:hidden" aria-label="Navigation mobile">
          <div className="container-site pt-3 pb-5">
            <p className="text-xs font-semibold tracking-wider text-muted uppercase">Ventes à venir</p>
            <ul className="mt-1 mb-3">
              {navigation.ventes.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOuvert(false)}
                    className={`flex items-center gap-3 py-2.5 ${lien}`}
                  >
                    <Icone nom={item.icone} className="size-4 text-brand" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="border-t border-line/70 pt-2">
              {[
                ...navigation.liens,
                { href: "/blog", label: "Blog" },
                { href: "/faq", label: "Foire aux questions" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOuvert(false)}
                    className={`flex items-center gap-2 py-2.5 ${lien}`}
                  >
                    {item.label}
                    {estActif(item.href) && <span aria-hidden className="size-1.5 rounded-full bg-brand" />}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/mon-compte"
                onClick={() => setOuvert(false)}
                className="rounded-md border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-surface"
              >
                Espace abonné
              </Link>
              <a
                href={`${urlEspaceAvocats}/connexion`}
                className="rounded-md border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-surface"
              >
                Espace avocats
              </a>
              <Link
                href="/abonnement"
                onClick={() => setOuvert(false)}
                className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
              >
                S&apos;abonner
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
