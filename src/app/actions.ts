"use server";

// Server Actions des formulaires publics. TODO : brancher sur le back-office / service d'emailing.

export async function inscrireNewsletter(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return;
  console.info("[newsletter] inscription", email);
}

export async function envoyerContact(formData: FormData) {
  console.info("[contact] message reçu", Object.fromEntries(formData));
}
