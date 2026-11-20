import type { Metadata } from "next";
import { Suspense } from "react";

import { seDeconnecterPro } from "@/app/actions";
import { OngletsBackOffice } from "@/components/backoffice/OngletsBackOffice";
import { professionnelConnecte } from "@/lib/session";

export const metadata: Metadata = {
  title: "Espace professionnel",
  robots: { index: false, follow: false },
};

/** Professionnel connecté et déconnexion (chaque page renvoie elle-même vers la connexion). */
async function Utilisateur() {
  const pro = await professionnelConnecte();
  if (!pro) return null;
  return (
    <div className="flex shrink-0 items-center gap-2 text-sm">
      <span className="hidden text-ink/70 md:inline">{pro.nom}</span>
      <form action={seDeconnecterPro}>
        <button
          type="submit"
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
        </button>
      </form>
    </div>
  );
}

export default function EspaceProLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-[70vh] bg-[#f6f5f3]">
      <div className="border-b border-line/70 bg-white">
        <div className="container-site flex items-center justify-between gap-4">
          <Suspense fallback={<div className="h-12 flex-1" />}>
            <OngletsBackOffice />
          </Suspense>
          <Suspense>
            <Utilisateur />
          </Suspense>
        </div>
      </div>
      <div className="container-site pt-8 pb-16">
        <Suspense
          fallback={
            <div
              aria-hidden
              className="h-64 animate-pulse rounded-2xl bg-white"
            />
          }
        >
          {children}
        </Suspense>
      </div>
    </div>
  );
}
