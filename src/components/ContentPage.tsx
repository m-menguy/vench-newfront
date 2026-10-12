import { PageHeading } from "@/components/PageHeading";

/** Gabarit des pages éditoriales : en-tête + contenu (HTML importé ou composants). */
export function ContentPage({
  titre,
  sousTitre,
  html,
  children,
}: {
  titre: string;
  sousTitre?: string;
  /** Contenu HTML nettoyé à l'import (source de confiance) */
  html?: string;
  children?: React.ReactNode;
}) {
  return (
    <>
      <PageHeading titre={titre} sousTitre={sousTitre} miettes={[{ label: titre }]} />
      <div className="container-site max-w-3xl py-12">
        {html && <div className="prose-article" dangerouslySetInnerHTML={{ __html: html }} />}
        {children}
      </div>
    </>
  );
}
