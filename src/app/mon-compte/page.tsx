import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { annulerResiliation } from "@/app/actions";
import { carteCompte, ChargementCompte } from "@/components/compte/PageCompte";
import { GrilleFavoris, InterrupteurAlerte, MenuCompte } from "@/components/compte/EspaceClient";
import { FormulaireConnexion } from "@/components/compte/FormulaireConnexion";
import { PopupRappels } from "@/components/rappels/PopupRappels";
import { CarteVenteCompacte } from "@/components/selection/CarteVenteCompacte";
import { titreLisible } from "@/components/VenteCard";
import { ajouterHeures } from "@/lib/agenda";
import { Icone } from "@/components/vente/Icone";
import { formatDateTexte } from "@/lib/format";
import { formatEuros, prixFormule } from "@/lib/offres";
import { construireMetadata } from "@/lib/seo";
import { COMPTES_TEST, utilisateurConnecte, type Utilisateur } from "@/lib/session";
import type { Echeance } from "@/lib/rappels";
import { getTribunal, getVentesAVenir } from "@/lib/ventes";

export const metadata: Metadata = construireMetadata({
  titre: "Mon espace",
  description: "Connectez-vous à votre espace abonné Vench : favoris, alertes, abonnement et factures.",
  chemin: "/mon-compte",
  noindex: true,
});

const coche = <path d="M5 12.5l4 4 10-10" />;
// L'encart d'accès de test s'affiche en développement, ou avec ACCES_TEST=1 (préproduction)
const afficherAccesTest = process.env.NODE_ENV !== "production" || process.env.ACCES_TEST === "1";

export default function MonComptePage({ searchParams }: PageProps<"/mon-compte">) {
  return (
    <div className="bg-[#faf8f6]">
      <div className="container-site pt-10 pb-16 sm:pt-14 sm:pb-20">
        <Suspense fallback={<ChargementCompte />}>
          <Contenu suite={searchParams.then((sp) => (typeof sp.suite === "string" ? sp.suite : undefined))} />
        </Suspense>
      </div>
    </div>
  );
}

async function Contenu({ suite }: { suite: Promise<string | undefined> }) {
  const utilisateur = await utilisateurConnecte();
  return utilisateur ? <TableauDeBord utilisateur={utilisateur} /> : <Connexion suite={await suite} />;
}

/* -------------------------------------------------------------------------- */
/* Visiteur non connecté                                                       */
/* -------------------------------------------------------------------------- */

function Connexion({ suite }: { suite?: string }) {
  const avantages = [
    "Vos ventes en favori, avec un rappel avant l'audience",
    "Des alertes sur les nouvelles ventes de votre secteur",
    "Votre abonnement : vos factures, la résiliation en ligne",
  ];
  return (
    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-[1.25fr_1fr]">
      <section aria-labelledby="connexion-titre" className={`${carteCompte} p-6 sm:p-8`}>
        <h1 id="connexion-titre" className="text-2xl font-bold">
          Se connecter
        </h1>
        <div className="mt-6">
          <FormulaireConnexion suite={suite} accesTest={afficherAccesTest ? COMPTES_TEST[0] : undefined} />
        </div>
        <p className="mt-6 border-t border-line/70 pt-5 text-sm text-muted">
          Pas encore de compte ? Il se crée en même temps que votre abonnement, depuis une fiche de vente ou la page des
          formules.{" "}
          <Link href="/abonnement" className="font-semibold text-brand-dark hover:text-brand">
            Voir les formules
          </Link>
        </p>
      </section>

      <aside className="flex flex-col rounded-2xl bg-brand-soft p-6 sm:p-8">
        <h2 className="text-lg font-bold">Avec votre compte</h2>
        <ul className="mt-4 space-y-3 text-sm text-ink/85">
          {avantages.map((a) => (
            <li key={a} className="flex gap-2.5">
              <Icone d={coche} className="mt-0.5 size-4 text-brand" />
              {a}
            </li>
          ))}
        </ul>
        <p className="mt-auto border-t border-brand/15 pt-5 text-xs text-ink/70">
          Vous voulez arrêter votre abonnement sans vous connecter ?{" "}
          <Link href="/resilier-abonnement" className="font-semibold text-brand-dark underline underline-offset-2">
            Résilier sans connexion
          </Link>
        </p>
      </aside>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Abonné connecté                                                             */
/* -------------------------------------------------------------------------- */

async function TableauDeBord({ utilisateur: u }: { utilisateur: Utilisateur }) {
  const a = u.abonnement;
  const aVenir = await getVentesAVenir();
  const cartes = aVenir.map((v) => ({ id: v.id, carte: <CarteVenteCompacte vente={v} abonne={Boolean(a)} /> }));
  // Visites et audiences à venir : la pop-up retient celles des ventes suivies, à J-7 et J-1
  const echeances: Echeance[] = aVenir.flatMap((v) => {
    const commun = { venteId: v.id, titre: titreLisible(v.titre), ville: v.ville, slug: v.slug };
    const tribunal = getTribunal(v.tribunalCode);
    return [
      ...v.visites.map((vi) => ({
        ...commun,
        type: "visite" as const,
        date: vi.date,
        heure: vi.debut,
        fin: vi.fin,
        lieu: `${v.ville} (${v.codePostal})`,
      })),
      {
        ...commun,
        type: "vente" as const,
        date: v.dateVente,
        heure: v.heureVente,
        fin: ajouterHeures(v.heureVente, 2),
        lieu: tribunal ? `Tribunal judiciaire de ${tribunal.nom}` : "Tribunal judiciaire",
      },
    ];
  });
  const auMois = a?.periodicite === "mois";
  const prixAnnuel = a
    ? prixFormule(a.formule === "Investisseur" ? "investisseur" : "essentiel", "departement", "annee")
    : 0;
  const economie = a ? a.prix * 12 - prixAnnuel : 0;
  const titreSection = "mb-3 text-lg font-bold";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[14rem_minmax(0,1fr)]">
      <PopupRappels echeances={echeances} favorisParDefaut={u.favorisParDefaut} />
      <MenuCompte favorisParDefaut={u.favorisParDefaut} nbAlertes={u.listeAlertes.length} />

      <div className="min-w-0 space-y-9">
        <div id="tableau" className="scroll-mt-24">
          <h1 className="text-3xl font-bold">Bonjour {u.prenom}</h1>
          {u.nouvellesVentes > 0 && (
            <p className="mt-1 text-sm text-muted">
              {u.nouvellesVentes} nouvelle{u.nouvellesVentes > 1 ? "s" : ""} vente{u.nouvellesVentes > 1 ? "s" : ""}{" "}
              correspond{u.nouvellesVentes > 1 ? "ent" : ""} à vos alertes depuis votre dernière visite.
            </p>
          )}
        </div>

        {/* Abonnement */}
        <section id="abonnement" aria-label="Mon abonnement" className={`${carteCompte} scroll-mt-24 p-5 sm:p-6`}>
          {a ? (
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs text-muted">Mon abonnement</p>
                <p className="mt-0.5 text-xl font-bold">
                  {a.formule} · {a.perimetre}
                </p>
                {u.resilieLe ? (
                  <p className="mt-1.5 text-sm text-ink/75">
                    Résilié : vous gardez l&apos;accès jusqu&apos;au {formatDateTexte(a.echeance)}.
                  </p>
                ) : (
                  <p className="mt-1.5 text-sm text-ink/75">
                    {auMois ? "Mensuel sans engagement" : "Annuel"}, {formatEuros(a.prix)} par {a.periodicite}.{" "}
                    {auMois ? "Prochain prélèvement" : "Renouvellement"} le {formatDateTexte(a.echeance)}.
                  </p>
                )}
                {auMois && !u.resilieLe && economie > 0 && (
                  <p className="mt-1 text-sm font-semibold">
                    À l&apos;année : {formatEuros(prixAnnuel)}, soit {formatEuros(Math.round(economie * 100) / 100)}{" "}
                    d&apos;économie
                  </p>
                )}
              </div>
              <div className="flex shrink-0 flex-col items-stretch gap-2 sm:w-48">
                {u.resilieLe ? (
                  <form action={annulerResiliation}>
                    <button type="submit" className="btn-primary h-10 w-full">
                      Annuler la résiliation
                    </button>
                  </form>
                ) : (
                  <>
                    {auMois && (
                      <Link href="/abonnement" className="btn-primary h-10">
                        Passer à l&apos;année
                      </Link>
                    )}
                    <Link
                      href="/abonnement"
                      className="flex h-10 items-center justify-center rounded-md border border-ink/25 bg-white text-sm font-semibold hover:border-brand hover:text-brand"
                    >
                      Changer de formule
                    </Link>
                    <Link
                      href="/mon-compte/abonnement/resilier"
                      className="mt-1 text-center text-xs text-brand-dark underline underline-offset-2 hover:text-brand"
                    >
                      Résilier mon abonnement
                    </Link>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-muted">Vous n&apos;avez pas d&apos;abonnement en cours.</p>
              <Link href="/abonnement" className="btn-primary">
                Voir les formules
              </Link>
            </div>
          )}
        </section>

        {/* Alertes */}
        <section id="alertes" aria-labelledby="alertes-titre" className="scroll-mt-24">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="alertes-titre" className={titreSection}>
              Mes alertes
            </h2>
            <Link href="/ventes" className="text-sm font-semibold text-brand-dark hover:text-brand">
              Créer une alerte
            </Link>
          </div>
          {u.listeAlertes.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line bg-white p-6 text-center text-sm text-muted">
              Aucune alerte. Lancez une recherche, puis « Créer une alerte » pour être prévenu des nouvelles ventes.
            </p>
          ) : (
            <ul className={`${carteCompte} divide-y divide-line/70`}>
              {u.listeAlertes.map((al) => (
                <li key={al.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{al.titre}</p>
                    <p className="text-xs text-muted">{al.frequence}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <InterrupteurAlerte actifParDefaut={al.active} titre={al.titre} />
                    <Link href={al.lien} className="text-xs font-semibold text-ink/70 hover:text-brand">
                      Modifier
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Favoris */}
        <section id="favoris" aria-labelledby="favoris-titre" className="scroll-mt-24">
          <h2 id="favoris-titre" className={titreSection}>
            Mes favoris
          </h2>
          <GrilleFavoris cartes={cartes} favorisParDefaut={u.favorisParDefaut} />
        </section>

        {/* Factures */}
        <section aria-labelledby="factures-titre">
          <h2 id="factures-titre" className={titreSection}>
            Factures
          </h2>
          {u.factures.length === 0 ? (
            <p className="text-sm text-muted">Aucune facture pour le moment.</p>
          ) : (
            <ul className={`${carteCompte} divide-y divide-line/70`}>
              {u.factures.map((f) => (
                <li key={f.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                  <span>
                    {f.periode} · <span className="text-muted">{f.libelle}</span>
                  </span>
                  <span className="flex items-center gap-4">
                    <span className="font-semibold">{formatEuros(f.montant)}</span>
                    <a href={f.url} className="text-xs font-semibold text-brand-dark hover:text-brand">
                      PDF
                    </a>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Informations */}
        <section id="informations" aria-labelledby="informations-titre" className="scroll-mt-24">
          <h2 id="informations-titre" className={titreSection}>
            Mes informations
          </h2>
          <dl className={`${carteCompte} grid gap-4 p-5 text-sm sm:grid-cols-3`}>
            <div>
              <dt className="text-xs text-muted">Prénom</dt>
              <dd className="font-semibold">{u.prenom}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Adresse e-mail</dt>
              <dd className="font-semibold">{u.email}</dd>
            </div>
            <div className="sm:text-right">
              <Link href="/contact" className="text-xs font-semibold text-brand-dark hover:text-brand">
                Modifier mes informations
              </Link>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
