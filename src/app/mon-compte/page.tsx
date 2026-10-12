import type { Metadata } from "next";
import Link from "next/link";

import { PageHeading } from "@/components/PageHeading";
import { construireMetadata } from "@/lib/seo";

export const metadata: Metadata = construireMetadata({
  titre: "Mon compte",
  description: "Connectez-vous à votre espace abonné Vench.",
  chemin: "/mon-compte",
  noindex: true,
});

// TODO : brancher l'authentification
export default function MonComptePage() {
  return (
    <>
      <PageHeading titre="Mon compte" miettes={[{ label: "Mon compte" }]} />
      <div className="container-site grid gap-8 py-10 md:grid-cols-2">
        <form className="space-y-4 rounded-lg border border-line p-6">
          <h2 className="text-xl font-bold">Se connecter</h2>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Email</span>
            <input type="email" name="email" required autoComplete="email" className="field" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Mot de passe</span>
            <input type="password" name="password" required autoComplete="current-password" className="field" />
          </label>
          <div className="flex items-center justify-between">
            <button type="submit" className="btn-primary">Connexion</button>
            <a href="#" className="text-sm text-muted underline">Mot de passe oublié</a>
          </div>
        </form>
        <div className="rounded-lg bg-brand-soft p-6">
          <h2 className="text-xl font-bold">Pas encore abonné ?</h2>
          <p className="my-3 text-muted">
            Accédez au descriptif complet des ventes, aux informations PLU, à la carte parcellaire et créez des alertes.
          </p>
          <Link href="/abonnement" className="btn-primary">S&apos;abonner</Link>
        </div>
      </div>
    </>
  );
}
