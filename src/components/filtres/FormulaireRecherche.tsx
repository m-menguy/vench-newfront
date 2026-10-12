"use client";

import { useRouter } from "next/navigation";

/**
 * Formulaire GET vers /ventes : ignore les champs vides pour garder des URL propres
 * et navigue côté client. Sans JavaScript, il reste un formulaire GET classique.
 */
export function FormulaireRecherche({
  children,
  className,
  action = "/ventes",
}: {
  children: React.ReactNode;
  className?: string;
  action?: string;
}) {
  const router = useRouter();

  const soumettre = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const params = new URLSearchParams();
    for (const [cle, valeur] of new FormData(e.currentTarget)) {
      if (typeof valeur === "string" && valeur.trim() && !(cle === "tri" && valeur === "date")) {
        params.append(cle, valeur.trim());
      }
    }
    const qs = params.toString();
    router.push(qs ? `${action}?${qs}` : action);
  };

  return (
    <form action={action} onSubmit={soumettre} className={className}>
      {children}
    </form>
  );
}
