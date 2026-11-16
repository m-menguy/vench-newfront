import Image from "next/image";
import Link from "next/link";

import { FormulairePro } from "@/components/abonnement/FormulairePro";
import { Icone } from "@/components/vente/Icone";
import { footerLinks } from "@/lib/site";

const offres = [
  {
    titre: "Publier une vente",
    icone: <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4" />,
    texte:
      "Transmettez l'avis, le procès-verbal descriptif et les dates de visite. La fiche porte la mention « Transmise par l'avocat » et vos coordonnées.",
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
      "Vous représentez des enchérisseurs ? Figurez dans l'annuaire des avocats, consulté depuis chaque fiche de vente de votre tribunal. Le référencement est gratuit.",
    lien: { href: "#parlons", label: "Demander mon référencement" },
  },
];

const journaux = [
  { src: "affiches-parisiennes.png", nom: "Affiches Parisiennes" },
  { src: "petites-affiches-des-AM.png", nom: "Petites Affiches des Alpes-Maritimes" },
  { src: "nouvelles-publications.png", nom: "Les Nouvelles Publications" },
  { src: "le-tout-lyon.png", nom: "Le Tout Lyon" },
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
    <section aria-label="Ils travaillent avec Vench" className="border-y border-line/70 bg-white py-6">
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

/** Onglet « Professionnels » de /abonnement. */
export function Professionnels() {
  return (
    <>
      <div className="mt-10">
        <p className="text-xs font-semibold text-brand-dark">Professionnels</p>
        <h2 className="mt-2 max-w-3xl font-display text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
          Donnez de la visibilité à vos ventes, suivez le marché des enchères
        </h2>
        <p className="mt-3 max-w-2xl text-muted">
          Avocats, publiez vos ventes là où les enchérisseurs les cherchent. Investisseurs et marchands de biens,
          appuyez vos décisions sur les résultats réels.
        </p>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {offres.map((o) => (
            <li key={o.titre} className="flex flex-col rounded-2xl border border-line/70 bg-white p-5">
              <Icone d={o.icone} className="size-5 text-brand" />
              <h3 className="mt-3 text-lg leading-snug font-bold">{o.titre}</h3>
              <p className="mt-2 text-sm text-muted">{o.texte}</p>
              {o.prix && <p className="mt-3 text-sm font-semibold">{o.prix}</p>}
              <Link href={o.lien.href} className="mt-auto pt-5 text-sm font-semibold text-brand-dark hover:text-brand">
                {o.lien.label} →
              </Link>
            </li>
          ))}
          <li className="flex flex-col rounded-2xl bg-ink p-5 text-white">
            <Icone d={<path d="M4 6h16M4 12h16M4 18h10" />} className="size-5 text-brand" />
            <h3 className="mt-3 text-lg leading-snug font-bold">Vench Pro, bêta</h3>
            <p className="mt-2 text-sm text-white/70">
              Toute la France avec les résultats, et des études statistiques faites pour vous : prix obtenus, volumes,
              évolution par ville et par tribunal.
            </p>
            <p className="mt-3 text-sm font-semibold">49,90 € par mois, sans engagement</p>
            <Link href="#parlons" className="mt-auto pt-5 text-sm font-semibold text-brand-light hover:text-brand">
              Rejoindre la bêta →
            </Link>
          </li>
        </ul>
      </div>

      <div className="-mx-4 mt-12 sm:-mx-6">
        <Partenaires />
      </div>

      <section
        id="parlons"
        aria-labelledby="parlons-titre"
        className="mt-12 grid scroll-mt-24 gap-8 lg:grid-cols-[18rem_1fr]"
      >
        <div>
          <h2 id="parlons-titre" className="text-2xl font-bold">
            Parlons de vos ventes
          </h2>
          <p className="mt-3 text-sm text-muted">
            Publication, mise en avant, partenariat ou bêta Pro : l&apos;équipe Vench vous répond par e-mail.
          </p>
        </div>
        <FormulairePro />
      </section>
    </>
  );
}
