import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-site py-24 text-center">
      <p className="text-6xl font-bold text-brand">404</p>
      <h1 className="mt-4 text-2xl font-bold">Page introuvable</h1>
      <p className="mt-2 text-muted">Cette page n&apos;existe pas ou la vente n&apos;est plus en ligne.</p>
      <Link href="/ventes" className="btn-primary mt-6">Voir les ventes en cours</Link>
    </div>
  );
}
