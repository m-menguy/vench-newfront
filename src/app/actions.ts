"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { COOKIE_RESILIATION, utilisateurConnecte } from "@/lib/session";

// Server Actions des formulaires publics. TODO : brancher sur le back-office / service d'emailing.

export type EtatNewsletter = { statut: "idle" | "succes" | "erreur"; message?: string; email?: string };

const EMAIL_VALIDE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function inscrireNewsletter(_etat: EtatNewsletter, formData: FormData): Promise<EtatNewsletter> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL_VALIDE.test(email)) {
    return { statut: "erreur", message: "Merci de saisir une adresse email valide (ex. nom@exemple.fr).", email };
  }
  console.info("[newsletter] inscription", email);
  return { statut: "succes", email };
}

export async function envoyerContact(formData: FormData) {
  console.info("[contact] message reçu", Object.fromEntries(formData));
}

// --- Résiliation d'abonnement -------------------------------------------------------------------

/** Résiliation depuis l'espace abonné. TODO : appeler l'API d'abonnement et envoyer l'e-mail de confirmation. */
export async function resilierMonAbonnement(formData: FormData) {
  const utilisateur = await utilisateurConnecte();
  if (!utilisateur?.abonnement) redirect("/resilier-abonnement");
  if (!utilisateur.resilieLe) {
    console.info("[resiliation] espace abonné", utilisateur.email, formData.get("motif") ?? "sans motif");
    (await cookies()).set(COOKIE_RESILIATION, new Date().toISOString(), { httpOnly: true, sameSite: "lax", path: "/" });
  }
  redirect("/mon-compte/abonnement/resilier/confirmation");
}

export async function annulerResiliation() {
  console.info("[resiliation] annulation");
  (await cookies()).delete(COOKIE_RESILIATION);
  redirect("/mon-compte");
}

export type EtatResiliation = {
  statut: "idle" | "succes" | "erreur";
  erreurs?: { email?: string; nom?: string };
  valeurs?: { email: string; nom: string; reference: string };
};

/** Résiliation sans connexion. TODO : retrouver l'abonnement et envoyer la confirmation avec la date de fin. */
export async function demanderResiliation(_etat: EtatResiliation, formData: FormData): Promise<EtatResiliation> {
  const valeurs = {
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    nom: String(formData.get("nom") ?? "").trim(),
    reference: String(formData.get("reference") ?? "").trim(),
  };
  const erreurs: EtatResiliation["erreurs"] = {};
  if (!EMAIL_VALIDE.test(valeurs.email)) erreurs.email = "Saisissez l'adresse e-mail de votre compte (ex. nom@exemple.fr).";
  if (!valeurs.nom) erreurs.nom = "Indiquez le nom et prénom, ou la société, du titulaire du compte.";
  if (erreurs.email || erreurs.nom) return { statut: "erreur", erreurs, valeurs };

  console.info("[resiliation] sans connexion", valeurs);
  return { statut: "succes", valeurs };
}

// --- Débloquer une vente (souscription) ----------------------------------------------------------

export type EtatSouscription = {
  statut: "idle" | "succes" | "erreur";
  erreurs?: Partial<Record<"email" | "motDePasse" | "nom" | "cgv" | "acces", string>>;
};

/**
 * Souscription depuis une fiche vente. TODO : créer le compte / authentifier, puis créer le paiement
 * chez le prestataire (les données de carte ne transitent jamais par ce serveur).
 */
export async function souscrireOffre(_etat: EtatSouscription, formData: FormData): Promise<EtatSouscription> {
  const champ = (n: string) => String(formData.get(n) ?? "").trim();
  const nouveauCompte = champ("compte") !== "existant";
  const erreurs: EtatSouscription["erreurs"] = {};

  if (!EMAIL_VALIDE.test(champ("email").toLowerCase())) erreurs.email = "Saisissez une adresse e-mail valide.";
  if (champ("motDePasse").length < (nouveauCompte ? 8 : 1))
    erreurs.motDePasse = nouveauCompte ? "8 caractères minimum." : "Saisissez votre mot de passe.";
  if (nouveauCompte && !champ("nom")) erreurs.nom = "Indiquez votre nom et prénom, ou votre société.";
  if (!formData.get("cgv")) erreurs.cgv = "Acceptez les conditions générales pour continuer.";
  if (!formData.get("acces")) erreurs.acces = "Cochez cette case pour accéder tout de suite à la fiche.";
  if (Object.keys(erreurs).length) return { statut: "erreur", erreurs };

  console.info("[souscription]", {
    vente: champ("vente"),
    formule: champ("formule"),
    zone: champ("zone"),
    rythme: champ("rythme"),
    email: champ("email"),
    alerte: !!formData.get("alerte"),
  });
  return { statut: "succes" };
}
