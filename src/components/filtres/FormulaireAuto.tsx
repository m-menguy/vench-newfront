"use client";

import { useRouter } from "next/navigation";

/** Formulaire GET appliqué dès qu'un champ change (listes de choix) ; reste un formulaire classique sans JavaScript. */
export function FormulaireAuto({
  action,
  className,
  children,
}: {
  action: string;
  className?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const envoyer = (form: HTMLFormElement) => {
    const params = new URLSearchParams();
    for (const [cle, valeur] of new FormData(form)) {
      if (typeof valeur === "string" && valeur) params.append(cle, valeur);
    }
    const qs = params.toString();
    router.push(qs ? `${action}?${qs}` : action, { scroll: false });
  };
  return (
    <form
      action={action}
      className={className}
      onChange={(e) => envoyer(e.currentTarget)}
      onSubmit={(e) => {
        e.preventDefault();
        envoyer(e.currentTarget);
      }}
    >
      {children}
    </form>
  );
}
