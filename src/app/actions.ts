"use server";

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
