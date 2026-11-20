import Image from "next/image";
import Link from "next/link";

import { envoyerContact } from "@/app/actions";
import { JsonLd } from "@/components/JsonLd";
import { chiffresCles, footerLinks } from "@/lib/site";
import { construireMetadata, filAriane } from "@/lib/seo";

export const metadata = construireMetadata({
  titre: "Qui sommes-nous ?",
  description:
    "Vench réunit les ventes aux enchères immobilières judiciaires de France en un seul endroit, avec leur source, leurs documents et leur résultat.",
  chemin: "/qui-sommes-nous",
});

const nombre = new Intl.NumberFormat("fr-FR");

const chiffres = [
  { label: "Ventes à venir", valeur: nombre.format(chiffresCles.ventesAVenir), note: "Mises à jour chaque jour" },
  { label: "Tribunaux judiciaires", valeur: nombre.format(chiffresCles.tribunaux) },
  { label: "Résultats publiés", valeur: nombre.format(chiffresCles.resultats) },
  { label: "Résultats en ligne sous 3 jours", valeur: `${chiffresCles.resultatsSous3Jours} %`, accent: true },
];

const informationsLegales = [
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/cgv", label: "Conditions générales de vente" },
  { href: "/confidentialite", label: "Politique de confidentialité" },
  { href: "/informations-cookies", label: "Gestion des cookies" },
];

const journaux = [
  { src: "nouvelles-publications.png", nom: "Les Nouvelles Publications" },
  { src: "le-tout-lyon.png", nom: "Le Tout Lyon" },
  { src: "affiches-parisiennes.png", nom: "Affiches Parisiennes" },
  { src: "petites-affiches-des-AM.png", nom: "Petites Affiches des Alpes-Maritimes" },
];

export default function QuiSommesNousPage() {
  return (
    <>
      <JsonLd donnees={filAriane([{ label: "Qui sommes-nous" }])} />

      <div className="bg-[#faf8f6]">
        <div className="container-site pt-10 pb-14">
          <div className="grid gap-10 lg:grid-cols-[1fr_17rem] lg:gap-16">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-brand-dark">Qui sommes-nous</p>
              <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Rendre les ventes judiciaires lisibles par tous
              </h1>
              <div className="mt-5 space-y-4 text-[0.95rem] leading-relaxed text-ink/80">
                <p>
                  Les ventes aux enchères immobilières judiciaires sont publiques, mais leurs annonces sont dispersées
                  entre les journaux d&apos;annonces légales, les cabinets d&apos;avocats et les greffes. Vench les réunit
                  en un seul endroit, avec leur source, leurs documents et, après l&apos;audience, leur résultat.
                </p>
                <p>
                  Nous travaillons avec les avocats qui conduisent les ventes et avec les journaux qui les publient.
                  Après chaque audience, l&apos;équipe relève le résultat auprès des avocats, des greffes et des
                  tribunaux.
                </p>
              </div>

              <h2 className="mt-8 font-display text-lg font-bold">Anciennement VLimmo</h2>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-ink/80">
                Anciennement VLimmo, Vench se renouvelle pour offrir à ses utilisateurs une utilisation optimale. Nous
                sommes convaincus que notre engagement envers la qualité, la transparence et la simplicité contribue à
                faire de nous un leader dans notre domaine. Nous sommes experts dans le domaine des ventes aux enchères
                immobilières et nous fournissons toutes les statistiques nécessaires pour permettre à nos clients
                d&apos;analyser les tendances du marché de l&apos;immobilier judiciaire.
              </p>
            </div>

            <nav aria-label="Informations légales" className="self-start rounded-xl border border-line/70 bg-white p-5">
              <p className="font-display text-sm font-bold">Informations légales</p>
              <ul className="mt-2 divide-y divide-line/70 text-sm text-ink/80">
                {informationsLegales.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="block py-2.5 transition-colors hover:text-brand">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <dl className="mt-12 grid grid-cols-2 overflow-hidden rounded-xl border border-line/70 bg-white lg:grid-cols-4">
            {chiffres.map((c, i) => (
              <div
                key={c.label}
                className={`p-4 sm:p-5 ${i % 2 ? "border-l border-line/70" : ""} ${i >= 2 ? "border-t border-line/70 lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}
              >
                <dt className="text-xs text-ink/70">{c.label}</dt>
                <dd className={`mt-1 font-display text-xl font-bold ${c.accent ? "text-brand-dark" : ""}`}>{c.valeur}</dd>
                {c.note && <dd className="mt-1 text-xs text-muted">{c.note}</dd>}
              </div>
            ))}
          </dl>
        </div>
      </div>

      <section aria-labelledby="partenaires-titre" className="border-y border-line/70 bg-white py-6">
        <div className="container-site">
          <p id="partenaires-titre" className="text-center text-xs text-muted">
            Nos partenaires
          </p>
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-10 gap-y-5 opacity-70 grayscale">
            {journaux.map((j) => (
              <li key={j.src}>
                <Image src={`/img/partners/${j.src}`} alt={j.nom} width={160} height={60} className="h-8 w-auto" />
              </li>
            ))}
            {footerLinks.partenairesMetier.map((p) => (
              <li key={p.label} className="text-base font-bold tracking-tight whitespace-nowrap text-ink">
                {p.label}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="contact-titre" className="bg-[#faf8f6]">
        <div className="container-site grid max-w-5xl gap-10 py-14 md:grid-cols-[15rem_1fr] md:gap-12">
          <div>
            <h2 id="contact-titre" className="font-display text-2xl font-bold tracking-tight">
              Nous contacter
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-brand-dark">
              Une question sur une vente, votre abonnement ou un résultat ? Écrivez-nous.
            </p>
            <p className="mt-4 text-xs leading-relaxed text-ink/80">
              [adresse e-mail de contact]
              <br />
              [adresse postale de la société]
            </p>
            <p className="mt-4 text-xs leading-relaxed text-muted">
              Vench ne représente pas les enchérisseurs et ne donne pas de conseil juridique. Pour enchérir,{" "}
              <Link href="/avocats" className="font-semibold text-brand-dark underline underline-offset-2 hover:text-brand">
                adressez-vous à un avocat
              </Link>
              .
            </p>
          </div>

          <form action={envoyerContact} className="grid gap-4 rounded-xl border border-line/70 bg-white p-5 sm:grid-cols-2 sm:p-6">
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Nom</span>
              <input name="nom" required className="field" autoComplete="name" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">E-mail</span>
              <input name="email" type="email" required className="field" autoComplete="email" />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-sm font-semibold">Objet</span>
              <select name="objet" className="field">
                <option>Une question sur une vente</option>
                <option>Mon abonnement</option>
                <option>Un résultat</option>
                <option>Autre</option>
              </select>
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-sm font-semibold">Message</span>
              <textarea name="message" required rows={4} className="field" />
            </label>
            <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-2">
              <p className="max-w-xs text-xs text-muted">
                Vos données servent uniquement à vous répondre.{" "}
                <Link href="/confidentialite" className="underline underline-offset-2 hover:text-ink">
                  Politique de confidentialité
                </Link>
              </p>
              <button type="submit" className="btn-primary px-6">
                Envoyer
              </button>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
