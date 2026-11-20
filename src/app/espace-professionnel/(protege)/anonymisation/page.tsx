import type { Metadata } from "next";

export const metadata: Metadata = { title: "Anonymisation des documents" };

// TODO : brancher le service d'anonymisation (envoi des pièces, traitement, téléchargement du résultat).
export default function AnonymisationPage() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">
        Anonymisation des documents
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Retirez les noms, adresses et autres données personnelles des pièces de
        la vente avant leur mise en ligne.
      </p>
      <label className="mt-6 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line bg-white px-6 py-14 text-center transition-colors hover:border-brand">
        <svg
          viewBox="0 0 24 24"
          className="size-7 text-brand"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden
        >
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M12 17v-6M9 14l3-3 3 3" />
        </svg>
        <span className="font-semibold">Déposer un document PDF</span>
        <span className="text-sm text-muted">ou cliquez pour le choisir</span>
        <input type="file" accept="application/pdf" className="sr-only" />
      </label>
    </>
  );
}
