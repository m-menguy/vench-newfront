import Link from "next/link";

import { PageHeading } from "@/components/PageHeading";

export default function NotFound() {
  return (
    <>
      <PageHeading titre="Page introuvable" />
      <div className="container-site py-20 text-center">
        <p className="text-6xl font-bold text-brand">404</p>
        <p className="mt-4 text-muted">Cette page n&apos;existe pas ou la vente n&apos;est plus en ligne.</p>
        <Link href="/ventes" className="btn-primary mt-6">Voir les ventes en cours</Link>
      </div>
    </>
  );
}
