import { Header } from "@/components/Header";
import { professionnelConnecte, utilisateurConnecte } from "@/lib/session";

/**
 * En-tête selon la session : un seul bouton « Mon espace » vers l'espace du compte connecté
 * (professionnel en priorité), et pas de « Je m'abonne » pour un abonné ou un professionnel.
 */
export async function EnTete() {
  const [utilisateur, pro] = await Promise.all([utilisateurConnecte(), professionnelConnecte()]);
  return (
    <Header
      espace={pro ? "pro" : utilisateur ? "abonne" : undefined}
      sansAbonnement={Boolean(utilisateur?.abonnement) || Boolean(pro)}
    />
  );
}
