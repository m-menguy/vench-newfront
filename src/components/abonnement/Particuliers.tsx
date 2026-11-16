import Link from "next/link";

import { GrilleFormules } from "@/components/abonnement/GrilleFormules";
import { Icone } from "@/components/vente/Icone";
import { formatEuros, prixFormule, PRIX_PASS_RESULTAT } from "@/lib/offres";

const coche = <path d="M5 12.5l4 4 10-10" />;

const pro = {
  inclus: [
    "Tout ce que comprend Investisseur, France entière",
    "Prix moyen et prix médian obtenus",
    "Écart entre mise à prix et prix final",
    "Par type de bien et par période, à votre demande",
    "Nombre de ventes par département, par ville, par tribunal",
    "Évolution des prix dans le temps",
    "Résultats : adjugées, non requises, carences, surenchères",
    "Livrées en PDF et en tableur",
  ],
  usages: [
    { titre: "Cibler les bons secteurs", texte: "Voir où se vendent les biens qui vous intéressent, et à quel prix." },
    {
      titre: "Fixer son prix plafond",
      texte: "S'appuyer sur les prix obtenus pour des biens comparables avant l'audience.",
    },
    { titre: "Structurer ses recherches", texte: "Suivre les volumes et les tendances, tribunal par tribunal." },
  ],
};

const garanties = [
  {
    titre: "Paiement par carte sécurisé",
    texte: "Vos coordonnées bancaires ne sont jamais conservées par Vench.",
    icone: <path d="M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4" />,
  },
  {
    titre: "Sans engagement au mois",
    texte: "Vous arrêtez quand vous voulez, en ligne, sans frais.",
    icone: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2" />,
  },
  {
    titre: "Prévenu avant le renouvellement annuel",
    texte: "Un e-mail vous le rappelle un mois avant : résiliable en ligne d'un clic.",
    icone: <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" />,
  },
];

const questions: { question: string; reponse: React.ReactNode }[] = [
  {
    question: "Quand les résultats d'adjudication sont-ils disponibles ?",
    reponse:
      "85 % des résultats sont en ligne dans les 3 jours qui suivent l'audience. Certains peuvent tarder : l'équipe Vench les relève auprès des avocats, des greffes et des tribunaux.",
  },
  {
    question: "Qu'est-ce que le Pass 1 annonce ?",
    reponse: `Un accès à une seule fiche (adresse, documents, avocat…) jusqu'à l'audience, sans abonnement ni renouvellement : ${formatEuros(prixFormule("pass", "departement", "mois"))}, ou ${formatEuros(PRIX_PASS_RESULTAT)} avec le résultat de la vente.`,
  },
  {
    question: "Et si j'ai besoin d'un résultat rapidement ?",
    reponse:
      "Sur la fiche d'une vente passée, le bouton « Demande de résultat » prévient l'équipe, qui relance en priorité l'avocat ou le greffe.",
  },
  {
    question: "Pourquoi les documents de la vente ne sont-ils pas toujours disponibles ?",
    reponse:
      "Ils sont transmis par l'avocat poursuivant, parfois quelques jours après la publication de l'annonce. Ils sont ajoutés à la fiche dès leur réception.",
  },
  {
    question: "Faut-il un abonnement pour enchérir ?",
    reponse:
      "Non. L'abonnement donne accès aux informations sur les ventes. Pour enchérir, il faut mandater un avocat inscrit au barreau du tribunal et lui remettre une consignation.",
  },
  {
    question: "Au mois ou à l'année : que choisir ?",
    reponse:
      "Au mois, vous arrêtez quand vous voulez. À l'année, vous payez 10 mois pour 12 : c'est plus intéressant si votre recherche dure.",
  },
  {
    question: "Comment résilier ?",
    reponse: (
      <>
        En ligne, depuis votre{" "}
        <Link href="/mon-compte" className="font-semibold text-brand-dark underline underline-offset-2">
          espace abonné
        </Link>
        , ou sans vous connecter depuis la page{" "}
        <Link href="/resilier-abonnement" className="font-semibold text-brand-dark underline underline-offset-2">
          Résilier un abonnement
        </Link>
        . Au mois, aucun prélèvement suivant ; à l&apos;année, pas de renouvellement.
      </>
    ),
  },
];

/** Onglet « Particuliers » de /abonnement : les formules Vench. */
export function Particuliers() {
  return (
    <div className="mt-10">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-bold tracking-tight">Les formules Vench</h2>
        <p className="mt-3 text-muted">
          Essentiel pour suivre les ventes, Investisseur pour avoir aussi les résultats, sur un département ou toute la
          France. Au mois sans engagement, ou à l&apos;année pour payer moins. Ou un Pass pour tester sur une seule
          vente.
        </p>
      </div>

      <div className="mx-auto mt-7 max-w-4xl">
        <GrilleFormules />
        <p className="mt-4 text-center text-xs text-muted">
          Mensuel sans engagement : payé chaque mois, résiliable à tout moment en ligne, sans frais. Le Pass n&apos;est
          pas renouvelé. Prix TTC.
        </p>
        <p className="mt-1 text-center text-xs text-muted">
          « Le plus choisi » : 66 % des nouveaux abonnements de janvier à septembre 2026 incluent les résultats.
        </p>
      </div>

      {/* Vench Pro */}
      <section aria-labelledby="pro-titre" className="mx-auto mt-12 max-w-4xl rounded-2xl bg-ink p-6 text-white sm:p-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_15rem]">
          <div>
            <h2 id="pro-titre" className="flex flex-wrap items-center gap-3 text-2xl font-bold">
              Vench Pro
              <span className="rounded-md bg-brand px-2 py-0.5 text-xs font-semibold">Bêta · 30 places</span>
            </h2>
            <p className="mt-2 text-sm text-white/75">
              Pour les marchands de biens, agents et investisseurs actifs : la formule Investisseur sur toute la France,
              plus des études statistiques faites pour vous, sur demande.
            </p>
            <ul className="mt-5 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              {pro.inclus.map((i) => (
                <li key={i} className="flex gap-2">
                  <Icone d={coche} className="mt-0.5 size-4 text-brand" />
                  {i}
                </li>
              ))}
            </ul>
            <dl className="mt-6 grid gap-4 border-t border-white/15 pt-5 sm:grid-cols-3">
              {pro.usages.map((u) => (
                <div key={u.titre}>
                  <dt className="text-sm font-semibold">{u.titre}</dt>
                  <dd className="mt-1 text-xs text-white/60">{u.texte}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="self-start rounded-xl bg-white/[0.06] p-5 ring-1 ring-white/15">
            <p className="text-xs text-white/60">Tarif bêta</p>
            <p className="mt-1 text-3xl font-bold">
              49,90 € <span className="text-sm font-normal text-white/60">/mois</span>
            </p>
            <p className="mt-1 text-xs text-white/60">Sans engagement.</p>
            <p className="mt-3 text-xs text-white/75">4 études par an, livrées sous 5 jours ouvrés.</p>
            <Link href="/abonnement#professionnels" className="btn-primary mt-4 w-full">
              Rejoindre la bêta
            </Link>
            <p className="mt-2 text-center text-[11px] text-white/50">30 places pendant la bêta.</p>
          </div>
        </div>
      </section>

      {/* Garanties */}
      <ul className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-3">
        {garanties.map((g) => (
          <li key={g.titre} className="flex gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
              <Icone d={g.icone} />
            </span>
            <span>
              <span className="block text-sm font-semibold">{g.titre}</span>
              <span className="text-xs text-muted">{g.texte}</span>
            </span>
          </li>
        ))}
      </ul>

      {/* FAQ */}
      <section aria-labelledby="faq-titre" className="mx-auto mt-14 max-w-3xl">
        <h2 id="faq-titre" className="text-2xl font-bold">
          Questions fréquentes
        </h2>
        <div className="mt-5 space-y-2">
          {questions.map((q, i) => (
            <details key={q.question} open={i === 0} className="group rounded-xl border border-line/70 bg-white px-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-semibold hover:text-brand [&::-webkit-details-marker]:hidden">
                {q.question}
                <span
                  aria-hidden
                  className="grid size-6 shrink-0 place-items-center rounded-full border border-line text-brand transition-transform group-open:rotate-45"
                >
                  <Icone d={<path d="M12 5v14M5 12h14" />} className="size-3" />
                </span>
              </summary>
              <p className="pb-4 text-sm text-muted">{q.reponse}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
