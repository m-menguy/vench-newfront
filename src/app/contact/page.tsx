import type { Metadata } from "next";

import { envoyerContact } from "@/app/actions";
import { ContentPage } from "@/components/ContentPage";
import { construireMetadata } from "@/lib/seo";

export const metadata: Metadata = construireMetadata({
  titre: "Contact",
  description: "Contactez l'équipe Vench : demande d'information, dépôt d'annonce, référencement des avocats, signalement d'une erreur.",
  chemin: "/contact",
});

export default function ContactPage() {
  return (
    <ContentPage titre="Contact">
      <form action={envoyerContact} className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Nom</span>
          <input name="nom" required className="field" autoComplete="name" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Email</span>
          <input name="email" type="email" required className="field" autoComplete="email" />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-sm font-semibold">Objet</span>
          <select name="objet" className="field">
            <option>Demande d&apos;information</option>
            <option>Déposer une annonce</option>
            <option>Avocats des ventes - se faire référencer</option>
            <option>Signaler une erreur</option>
            <option>Autre</option>
          </select>
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-sm font-semibold">Message</span>
          <textarea name="message" required rows={6} className="field" />
        </label>
        <div className="sm:col-span-2">
          <button type="submit" className="btn-primary">Envoyer</button>
        </div>
      </form>
    </ContentPage>
  );
}
