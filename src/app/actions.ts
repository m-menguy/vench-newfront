"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  COOKIE_CONNECTE,
  COOKIE_SESSION_PRO,
  professionnelConnecte,
  verifierIdentifiantsPro,
  COOKIE_RESILIATION,
  COOKIE_SESSION,
  utilisateurConnecte,
  verifierIdentifiants,
} from "@/lib/session";

// Server Actions des formulaires publics. TODO : brancher sur le back-office / service d'emailing.

export type EtatNewsletter = {
  statut: "idle" | "succes" | "erreur";
  message?: string;
  email?: string;
};

const EMAIL_VALIDE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function inscrireNewsletter(
  _etat: EtatNewsletter,
  formData: FormData,
): Promise<EtatNewsletter> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (!EMAIL_VALIDE.test(email)) {
    return {
      statut: "erreur",
      message: "Merci de saisir une adresse email valide (ex. nom@exemple.fr).",
      email,
    };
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
    console.info(
      "[resiliation] espace abonné",
      utilisateur.email,
      formData.get("motif") ?? "sans motif",
    );
    (await cookies()).set(COOKIE_RESILIATION, new Date().toISOString(), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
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
export async function demanderResiliation(
  _etat: EtatResiliation,
  formData: FormData,
): Promise<EtatResiliation> {
  const valeurs = {
    email: String(formData.get("email") ?? "")
      .trim()
      .toLowerCase(),
    nom: String(formData.get("nom") ?? "").trim(),
    reference: String(formData.get("reference") ?? "").trim(),
  };
  const erreurs: EtatResiliation["erreurs"] = {};
  if (!EMAIL_VALIDE.test(valeurs.email))
    erreurs.email =
      "Saisissez l'adresse e-mail de votre compte (ex. nom@exemple.fr).";
  if (!valeurs.nom)
    erreurs.nom =
      "Indiquez le nom et prénom, ou la société, du titulaire du compte.";
  if (erreurs.email || erreurs.nom)
    return { statut: "erreur", erreurs, valeurs };

  console.info("[resiliation] sans connexion", valeurs);
  return { statut: "succes", valeurs };
}

// --- Débloquer une vente (souscription) ----------------------------------------------------------

export type EtatSouscription = {
  statut: "idle" | "succes" | "erreur";
  erreurs?: Partial<
    Record<"email" | "motDePasse" | "nom" | "cgv" | "acces", string>
  >;
};

/**
 * Souscription depuis une fiche vente. TODO : créer le compte / authentifier, puis créer le paiement
 * chez le prestataire (les données de carte ne transitent jamais par ce serveur).
 */
export async function souscrireOffre(
  _etat: EtatSouscription,
  formData: FormData,
): Promise<EtatSouscription> {
  const champ = (n: string) => String(formData.get(n) ?? "").trim();
  const nouveauCompte = champ("compte") !== "existant";
  const erreurs: EtatSouscription["erreurs"] = {};

  if (!EMAIL_VALIDE.test(champ("email").toLowerCase()))
    erreurs.email = "Saisissez une adresse e-mail valide.";
  if (champ("motDePasse").length < (nouveauCompte ? 8 : 1))
    erreurs.motDePasse = nouveauCompte
      ? "8 caractères minimum."
      : "Saisissez votre mot de passe.";
  if (nouveauCompte && !champ("nom"))
    erreurs.nom = "Indiquez votre nom et prénom, ou votre société.";
  if (!formData.get("cgv"))
    erreurs.cgv = "Acceptez les conditions générales pour continuer.";
  if (!formData.get("acces"))
    erreurs.acces = "Cochez cette case pour accéder tout de suite à la fiche.";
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

// --- Connexion à l'espace abonné ------------------------------------------------------------------

export type EtatConnexion = {
  statut: "idle" | "erreur";
  message?: string;
  email?: string;
};

/** Connexion (compte de test en attendant l'API). Redirige vers `suite` (chemin interne) ou l'espace abonné. */
export async function seConnecter(
  _etat: EtatConnexion,
  formData: FormData,
): Promise<EtatConnexion> {
  const email = String(formData.get("email") ?? "").trim();
  const motDePasse = String(formData.get("motDePasse") ?? "");
  if (!email || !motDePasse) {
    return {
      statut: "erreur",
      message: "Saisissez votre adresse e-mail et votre mot de passe.",
      email,
    };
  }
  if (!verifierIdentifiants(email, motDePasse)) {
    return {
      statut: "erreur",
      message: "Adresse e-mail ou mot de passe incorrect.",
      email,
    };
  }

  // « Rester connecté » : 30 jours ; sinon, cookie de session (effacé à la fermeture du navigateur)
  const duree = formData.get("rester") ? { maxAge: 60 * 60 * 24 * 30 } : {};
  const jar = await cookies();
  jar.set(COOKIE_SESSION, "demo", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    ...duree,
  });
  jar.set(COOKIE_CONNECTE, "1", { sameSite: "lax", path: "/", ...duree });

  const suite = String(formData.get("suite") ?? "");
  redirect(
    suite.startsWith("/") && !suite.startsWith("//") ? suite : "/mon-compte",
  );
}

export async function seDeconnecter() {
  const jar = await cookies();
  jar.delete(COOKIE_SESSION);
  jar.delete(COOKIE_CONNECTE);
  jar.delete(COOKIE_RESILIATION);
  redirect("/");
}

// --- Demande des professionnels (/abonnement#professionnels) ----------------------------------------

export type EtatDemandePro = {
  statut: "idle" | "succes" | "erreur";
  erreurs?: { nom?: string; email?: string; demande?: string };
  valeurs?: {
    nom: string;
    societe: string;
    email: string;
    profil: string;
    demande: string;
  };
};

/** TODO : transmettre la demande à l'équipe (e-mail / CRM). */
export async function envoyerDemandePro(
  _etat: EtatDemandePro,
  formData: FormData,
): Promise<EtatDemandePro> {
  const valeurs = {
    nom: String(formData.get("nom") ?? "").trim(),
    societe: String(formData.get("societe") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    profil: String(formData.get("profil") ?? ""),
    demande: String(formData.get("demande") ?? "").trim(),
  };
  const erreurs: EtatDemandePro["erreurs"] = {};
  if (!valeurs.nom) erreurs.nom = "Indiquez votre nom.";
  if (!EMAIL_VALIDE.test(valeurs.email))
    erreurs.email = "Saisissez une adresse e-mail valide.";
  if (valeurs.demande.length < 10)
    erreurs.demande = "Décrivez votre demande en quelques mots.";
  if (Object.keys(erreurs).length)
    return { statut: "erreur", erreurs, valeurs };
  console.info("[pro] demande reçue", {
    ...valeurs,
    demande: `${valeurs.demande.slice(0, 80)}…`,
  });
  return { statut: "succes", valeurs };
}

// --- Connexion à l'espace professionnel --------------------------------------------------------

/** Connexion au back office (compte de test en attendant l'API). */
export async function seConnecterPro(
  _etat: EtatConnexion,
  formData: FormData,
): Promise<EtatConnexion> {
  const email = String(formData.get("email") ?? "").trim();
  const motDePasse = String(formData.get("motDePasse") ?? "");
  if (!email || !motDePasse) {
    return {
      statut: "erreur",
      message: "Saisissez votre identifiant et votre mot de passe.",
      email,
    };
  }
  const pro = verifierIdentifiantsPro(email, motDePasse);
  if (!pro)
    return {
      statut: "erreur",
      message: "Identifiant ou mot de passe incorrect.",
      email,
    };

  const duree = formData.get("rester") ? { maxAge: 60 * 60 * 24 * 30 } : {};
  (await cookies()).set(COOKIE_SESSION_PRO, pro.email, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    ...duree,
  });
  const suite = String(formData.get("suite") ?? "");
  redirect(
    suite.startsWith("/espace-professionnel") ? suite : "/espace-professionnel",
  );
}

export async function seDeconnecterPro() {
  (await cookies()).delete(COOKIE_SESSION_PRO);
  redirect("/espace-professionnel/connexion");
}

// --- Espace professionnel : résultat de la vente, profil du cabinet -----------------------------

export type EtatResultat = { statut: "idle" | "erreur"; message?: string };

/** Publie l'issue de l'audience. TODO : enregistrer via l'API (annonce et résultats d'adjudication). */
export async function publierResultat(
  _etat: EtatResultat,
  formData: FormData,
): Promise<EtatResultat> {
  if (!(await professionnelConnecte()))
    redirect("/espace-professionnel/connexion");
  const annonce = String(formData.get("annonce") ?? "");
  const issue = String(formData.get("issue") ?? "");
  const prix = Number(String(formData.get("prix") ?? "").replace(/\D/g, ""));
  if (!["adjugee", "reportee", "non-requise", "carence"].includes(issue)) {
    return { statut: "erreur", message: "Choisissez l'issue de l'audience." };
  }
  if (issue === "adjugee" && !prix)
    return { statut: "erreur", message: "Indiquez le prix d'adjudication." };
  console.info("[espace pro] résultat publié", { annonce, issue, prix });
  redirect(`/espace-professionnel/annonces/${encodeURIComponent(annonce)}`);
}

export type EtatProfil = {
  statut: "idle" | "succes" | "erreur";
  message?: string;
};

/** Enregistre le profil du cabinet. TODO : envoyer à l'API du back office. */
export async function enregistrerProfil(
  _etat: EtatProfil,
  formData: FormData,
): Promise<EtatProfil> {
  if (!(await professionnelConnecte()))
    redirect("/espace-professionnel/connexion");
  if (!EMAIL_VALIDE.test(String(formData.get("email") ?? "").trim())) {
    return {
      statut: "erreur",
      message: "L'email de contact est invalide (ex. contact@cabinet.fr).",
    };
  }
  console.info("[espace pro] profil enregistré", Object.fromEntries(formData));
  return { statut: "succes" };
}
