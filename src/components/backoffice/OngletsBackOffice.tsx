"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const onglets = [
  { href: "/espace-professionnel", label: "Tableau de bord" },
  { href: "/espace-professionnel/annonces", label: "Mes annonces" },
  {
    href: "/espace-professionnel/anonymisation",
    label: "Anonymisation des documents",
  },
  { href: "/espace-professionnel/profil", label: "Profil du cabinet" },
  { href: "/espace-professionnel/widget", label: "Widget" },
];

/** Onglets de l'espace professionnel, soulignés en orange sur la page active. */
export function OngletsBackOffice() {
  const chemin = usePathname();
  const actif = (href: string) =>
    href === "/espace-professionnel"
      ? chemin === href
      : chemin === href || chemin.startsWith(`${href}/`);
  return (
    <nav
      aria-label="Espace professionnel"
      className="-mb-px flex min-w-0 gap-6 overflow-x-auto text-sm"
    >
      {onglets.map((o) => (
        <Link
          key={o.href}
          href={o.href}
          aria-current={actif(o.href) ? "page" : undefined}
          className={`shrink-0 border-b-2 py-3.5 font-medium transition-colors ${
            actif(o.href)
              ? "border-brand text-ink"
              : "border-transparent text-ink/65 hover:text-ink"
          }`}
        >
          {o.label}
        </Link>
      ))}
    </nav>
  );
}
