import Link from "next/link";

/** Gabarit des pages de compte : fond clair, colonne étroite, fil d'Ariane discret. */
export function PageCompte({
  miettes,
  children,
}: {
  miettes?: { label: string; href?: string }[];
  children: React.ReactNode;
}) {
  return (
    <div className="bg-[#faf8f6]">
      <div className="container-site pt-12 pb-16 sm:pt-16 sm:pb-20">
        <div className="mx-auto max-w-2xl">
          {miettes && (
            <nav aria-label="Fil d'Ariane" className="mb-5 text-xs text-muted">
              <ol className="flex flex-wrap gap-1">
                {miettes.map((m, i) => (
                  <li key={m.label} className={i > 0 ? "before:mr-1 before:content-['›']" : undefined}>
                    {m.href ? (
                      <Link href={m.href} className="hover:text-brand">
                        {m.label}
                      </Link>
                    ) : (
                      <span aria-current="page">{m.label}</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}

export const carteCompte = "rounded-2xl border border-line/70 bg-white shadow-[0_8px_24px_-18px_rgb(0_0_0/0.2)]";

export const miettesResiliation = [
  { label: "Mon espace", href: "/mon-compte" },
  // TODO : pointer vers la page « Abonnement et factures » quand elle existera
  { label: "Abonnement et factures", href: "/mon-compte" },
  { label: "Résilier" },
];

/** Squelette affiché pendant la lecture de la session. */
export function ChargementCompte() {
  return (
    <div aria-hidden className="space-y-4">
      <div className="h-32 animate-pulse rounded-2xl bg-white" />
      <div className="h-48 animate-pulse rounded-2xl bg-white/60" />
    </div>
  );
}
