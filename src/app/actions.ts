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
