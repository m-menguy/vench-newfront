"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const onglets = [
  { href: "/espace-professionnel", label: "Ventes" },
  { href: "/espace-professionnel/cabinet", label: "Mon cabinet" },
  {
    href: "/espace-professionnel/anonymisation",
    label: "Anonymisation des documents",
  },
];

/** Onglets du back office, soulignés en orange sur la page active. */
export function OngletsBackOffice() {
  const chemin = usePathname();
  return (
    <nav
      aria-label="Back office"
      className="mt-3 -mb-px flex gap-6 overflow-x-auto text-sm"
    >
      {onglets.map((o) => {
        const actif = chemin === o.href;
        return (
          <Link
            key={o.href}
            href={o.href}
            aria-current={actif ? "page" : undefined}
            className={`shrink-0 border-b-2 pb-3 font-medium transition-colors ${
              actif
                ? "border-brand text-ink"
                : "border-transparent text-ink/60 hover:text-ink"
            }`}
          >
            {o.label}
          </Link>
        );
      })}
    </nav>
  );
}
