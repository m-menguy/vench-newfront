import Image from "next/image";
import Link from "next/link";

import {
  EnTeteOnglet,
  Garanties,
  largeurBas,
  largeurOffres,
  NoteOffres,
  titreSection,
  type Garantie,
} from "@/components/abonnement/Commun";
import { FormulairePro } from "@/components/abonnement/FormulairePro";
import { Icone } from "@/components/vente/Icone";
import { footerLinks } from "@/lib/site";

const offres = [
  {
    titre: "Publier une vente",
    icone: <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4" />,
    texte:
      "Transmettez l'avis, le procès-verbal descriptif et les dates de visite. La fiche porte la mention « Transmise par l'avocat » et vos coordonnées.",
    prix: "Gratuit",
    lien: { href: "/deposer-une-annonce", label: "Publier une vente" },
  },
  {
    titre: "Mettre une vente en avant",
    icone: (
      <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />
    ),
    texte:
      "Votre vente dans la sélection de la semaine, en tête de l'accueil, avec l'étiquette « Mise en avant ». Vous suivez les vues, favoris et clics de la fiche.",
    prix: "Tarif sur demande, par vente",
    lien: { href: "#parlons", label: "Réserver une semaine" },
  },
  {
    titre: "Être dans l'annuaire",
    icone: <path d="M4 8h16v11H4zM9 8V5h6v3M4 13h16" />,
    texte:
      "Vous représentez des enchérisseurs ? Figurez dans l'annuaire des avocats, consulté depuis chaque fiche de vente de votre tribunal.",
    prix: "Gratuit",
    lien: { href: "#parlons", label: "Demander mon référencement" },
  },
];

const journaux = [
  { src: "affiches-parisiennes.png", nom: "Affiches Parisiennes" },
  { src: "petites-affiches-des-AM.png", nom: "Petites Affiches des Alpes-Maritimes" },
  { src: "nouvelles-publications.png", nom: "Les Nouvelles Publications" },
  { src: "le-tout-lyon.png", nom: "Le Tout Lyon" },
];

const garanties: Garantie[] = [
  {
    titre: "Une fiche à votre nom",
    texte: "Mention « Transmise par l'avocat » et vos coordonnées sur chaque vente publiée.",
    icone: <path d="M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4 21a8 8 0 0 1 16 0" />,
  },
  {
    titre: "Des chiffres sur vos ventes",
    texte: "Vues, favoris et clics de chaque fiche mise en avant.",
    icone: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  },
  {
    titre: "Une équipe qui vous répond",
    texte: "Par e-mail, pour la publication, la mise en avant comme pour la bêta Pro.",
    icone: <path d="M4 6h16v12H4zM4 7l8 6 8-6" />,
  },
];

/** Bandeau défilant : journaux (logos) et partenaires métier (noms). */
function Partenaires() {
  const elements = [
    ...journaux.map((j) => ({
      cle: j.src,
      rendu: <Image src={`/img/partners/${j.src}`} alt={j.nom} width={160} height={60} className="h-8 w-auto" />,
    })),
    ...footerLinks.partenairesMetier.map((p) => ({
      cle: p.label,
      rendu: <span className="text-lg font-bold tracking-tight whitespace-nowrap text-ink">{p.label}</span>,
    })),
  ];
  return (
    <section
      aria-label="Ils travaillent avec Vench"
      className={`${largeurOffres} mt-12 rounded-2xl border border-line/70 bg-white py-5`}
    >
      <p className="text-center text-xs font-semibold text-muted">Ils travaillent avec Vench</p>
      <div className="defilement-masque mt-4 overflow-hidden">
        <ul className="defilement flex w-max items-center opacity-60 grayscale hover:[animation-play-state:paused]">
          {[...elements, ...elements, ...elements, ...elements].map((e, i) => (
            <li key={i} aria-hidden={i >= elements.length || undefined} className="shrink-0 px-7">
              {e.rendu}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Onglet « Professionnels » de /abonnement (même gabarit que l'onglet Particuliers). */
export function Professionnels() {
  return (
    <div className="mt-10">
      <EnTeteOnglet titre="Les services aux professionnels">
        Avocats, publiez vos ventes là où les enchérisseurs les cherchent. Investisseurs et marchands de biens, appuyez
        vos décisions sur les résultats réels.
      </EnTeteOnglet>

      <div className={`${largeurOffres} mt-7`}>
        <ul className="grid gap-4 sm:grid-cols-2">
          {offres.map((o) => (
            <li key={o.titre} className="flex flex-col rounded-2xl border border-line/70 bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="flex items-center gap-2.5 text-lg leading-snug font-bold">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
                    <Icone d={o.icone} />
                  </span>
                  {o.titre}
                </h3>
              </div>
              <p className="mt-3 mb-4 text-sm text-muted">{o.texte}</p>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-4">
                <span className="text-sm font-semibold">{o.prix}</span>
                <Link href={o.lien.href} className="text-sm font-semibold text-brand-dark hover:text-brand">
                  {o.lien.label} →
                </Link>
              </div>
            </li>
          ))}
          <li className="flex flex-col rounded-2xl bg-ink p-5 text-white">
            <h3 className="flex flex-wrap items-center gap-2.5 text-lg leading-snug font-bold">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/10 text-brand">
                <Icone d={<path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />} />
              </span>
              Vench Pro
              <span className="rounded-md bg-brand px-2 py-0.5 text-xs font-semibold">Bêta</span>
            </h3>
            <p className="mt-3 text-sm text-white/70">
              Toute la France avec les résultats, et des études statistiques faites pour vous : prix obtenus, volumes,
              évolution par ville et par tribunal.
            </p>
            <span className="mb-4" />
            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
              <span className="text-sm font-semibold">49,90 € par mois, sans engagement</span>
              <Link href="#parlons" className="text-sm font-semibold text-brand-light hover:text-brand">
                Rejoindre la bêta →
              </Link>
            </div>
          </li>
        </ul>
        <NoteOffres>Publication et référencement gratuits. Prix TTC.</NoteOffres>
      </div>

      <Partenaires />

      <Garanties items={garanties} />

      <section id="parlons" aria-labelledby="parlons-titre" className={`${largeurBas} mt-14 scroll-mt-24`}>
        <h2 id="parlons-titre" className={titreSection}>
          Parlons de vos ventes
        </h2>
        <p className="mt-1.5 mb-5 text-sm text-muted">
          Publication, mise en avant, partenariat ou bêta Pro : l&apos;équipe Vench vous répond par e-mail.
        </p>
        <FormulairePro />
      </section>
    </div>
  );
}
