import type { Metadata } from "next";
import Link from "next/link";

import { OngletsBackOffice } from "@/components/backoffice/OngletsBackOffice";

// TODO : réserver l'accès aux administrateurs (authentification du back office) avant la mise en production.
export const metadata: Metadata = {
  title: "Back office",
  robots: { index: false, follow: false },
};

/** Utilisateur du back office (démonstration, en attendant l'authentification). */
const administrateur = { nom: "Alain Dupont" };

export default function BackOfficeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-[70vh] bg-[#faf8f6]">
      <div className="border-b border-line/70 bg-white">
        <div className="container-site">
          <div className="flex items-center justify-between gap-4 pt-5">
            <p className="flex items-center gap-2.5 text-sm font-semibold">
              <span className="h-4 w-0.5 rounded-full bg-brand" aria-hidden />
              Back office
            </p>
            <div className="flex items-center gap-3 text-sm">
              <span className="flex items-center gap-1.5 text-ink/80">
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
                {administrateur.nom}
              </span>
              <span className="h-5 w-px bg-line" aria-hidden />
              {/* TODO : déconnexion du back office */}
              <Link
                href="/"
                title="Se déconnecter"
                className="grid size-8 place-items-center rounded-full text-ink/60 transition-colors hover:bg-surface hover:text-brand"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden
                >
                  <path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" />
                </svg>
                <span className="sr-only">Se déconnecter</span>
              </Link>
            </div>
          </div>
          <OngletsBackOffice />
        </div>
      </div>
      <div className="container-site pt-8 pb-16">{children}</div>
    </div>
  );
}
