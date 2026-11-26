import Link from "next/link";
import { Suspense } from "react";

import { FormulaireAuto } from "@/components/filtres/FormulaireAuto";
import { TableauAnnonces } from "@/components/backoffice/TableauAnnonces";
import {
  boutonPrincipal,
  carte,
  date,
  fmt,
  lienAction,
  Picto,
  pictos,
} from "@/components/backoffice/ui";
import {
  getAnnonces,
  getProfil,
  periodeChoisie,
  statutAnnonce,
  surPeriode,
} from "@/lib/espace-pro";
import { ligneAnnonce } from "@/lib/espace-pro-lignes";
import { dateDuJour } from "@/lib/ventes";
import { exigerProfessionnel } from "@/lib/session";

export default function TableauDeBordPage({
  searchParams,
}: PageProps<"/espace-professionnel">) {
  return (
    <Suspense
      fallback={
        <div aria-hidden className="h-64 animate-pulse rounded-2xl bg-white" />
      }
    >
      <TableauDeBord searchParams={searchParams} />
    </Suspense>
  );
}

async function TableauDeBord({
  searchParams,
}: Pick<PageProps<"/espace-professionnel">, "searchParams">) {
  await exigerProfessionnel("/espace-professionnel");
  const [annonces, profil, ref, sp] = await Promise.all([
    getAnnonces(),
    getProfil(),
    dateDuJour(),
    searchParams,
  ]);
  const periode = periodeChoisie(sp.du, sp.au, ref);

  const vues = surPeriode(annonces.reduce((t, a) => t + a.vues, 0), periode);
  const clics = surPeriode(annonces.reduce((t, a) => t + a.clics, 0), periode);
  const visibles = annonces.filter((a) => a.visible).length;
  const nonVisibles = annonces.length - visibles;

  // À faire : résultats à saisir, cahiers des conditions de vente manquants
  const aFaire = [
    ...annonces
      .filter((a) => statutAnnonce(a, ref) === "audience-passee")
      .map((a) => ({
        cle: `resultat-${a.id}`,
        picto: pictos.marteau,
        titre: "Saisissez le résultat de la vente",
        texte: `${a.type} de ${a.ville}, audience du ${date(a.audience.date)} au ${a.tribunal}.`,
        lien: {
          href: `/espace-professionnel/annonces/${a.id}/resultat`,
          label: "Saisir le résultat",
        },
      })),
    ...annonces
      .filter(
        (a) =>
          statutAnnonce(a, ref) === "a-venir" &&
          !a.documents.some((d) => d.libelle.startsWith("Cahier")),
      )
      .map((a) => ({
        cle: `ccv-${a.id}`,
        picto: pictos.document,
        titre: `${a.type} de ${a.surface} m² à ${a.ville}`,
        texte: "Ajoutez le cahier des conditions de vente.",
        lien: {
          href: `/espace-professionnel/annonces/${a.id}#documents`,
          label: "Ajouter le document",
        },
      })),
  ];

  const indicateurs = [
    {
      picto: pictos.oeil,
      libelle: "Vues des annonces",
      valeur: fmt(vues),
      note: (
        <span className="text-emerald-700">
          +18 % par rapport à la période précédente
        </span>
      ),
    },
    {
      picto: pictos.clic,
      libelle: "Clics",
      valeur: fmt(clics),
      note: "Documents, téléphone, email et site du cabinet",
    },
    {
      picto: pictos.globe,
      libelle: "Visibles sur Vench",
      valeur: (
        <>
          {visibles}{" "}
          <span className="text-base font-normal text-muted">
            sur {annonces.length}
          </span>
        </>
      ),
      note:
        nonVisibles > 0 ? (
          <Link
            href="/espace-professionnel/annonces"
            className="text-brand-dark underline underline-offset-2 hover:text-brand"
          >
            {nonVisibles} annonce{nonVisibles > 1 ? "s" : ""} non mise
            {nonVisibles > 1 ? "s" : ""} en valeur
          </Link>
        ) : (
          "Toutes vos annonces sont en ligne"
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            Bonjour Maître {profil.nom}
          </h1>
          <FormulaireAuto
            action="/espace-professionnel"
            className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted"
          >
            <label htmlFor="periode-du">Du</label>
            <input
              id="periode-du"
              type="date"
              name="du"
              defaultValue={periode.du}
              max={periode.au}
              className="rounded-md border border-line bg-white px-2 py-1 text-ink"
            />
            <label htmlFor="periode-au">au</label>
            <input
              id="periode-au"
              type="date"
              name="au"
              defaultValue={periode.au}
              min={periode.du}
              max={ref}
              className="rounded-md border border-line bg-white px-2 py-1 text-ink"
            />
            <noscript>
              <button type="submit" className={lienAction}>
                Afficher
              </button>
            </noscript>
          </FormulaireAuto>
        </div>
        <Link href="/deposer-une-annonce" className={boutonPrincipal}>
          <Picto d={pictos.plus} />
          Déposer une annonce
        </Link>
      </div>

      <dl className="grid gap-4 md:grid-cols-3">
        {indicateurs.map((i) => (
          <div key={i.libelle} className={`${carte} p-5`}>
            <dt className="flex items-center gap-1.5 text-xs font-medium text-ink/70">
              <Picto d={i.picto} className="size-3.5" />
              {i.libelle}
            </dt>
            <dd className="mt-2 text-3xl font-bold">{i.valeur}</dd>
            <dd className="mt-1 text-xs text-muted">{i.note}</dd>
          </div>
        ))}
      </dl>

      {aFaire.length > 0 && (
        <section className={`${carte} p-5`} aria-labelledby="a-faire">
          <h2 id="a-faire" className="text-lg font-bold">
            À faire
          </h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {aFaire.map((t) => (
              <li
                key={t.cle}
                className="flex gap-3 rounded-xl border border-line/70 p-4"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-md bg-surface text-ink/70">
                  <Picto d={t.picto} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{t.titre}</p>
                  <p className="mt-0.5 text-xs text-muted">{t.texte}</p>
                  <Link
                    href={t.lien.href}
                    className={`mt-2 inline-block text-xs ${lienAction}`}
                  >
                    {t.lien.label}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <TableauAnnonces
        lignes={annonces.map((a) => ligneAnnonce(a, ref))}
        titre={
          <h2 className="text-lg font-bold">
            Mes annonces{" "}
            <span className="ml-1 text-xs font-normal text-muted">
              {annonces.length} annonces
            </span>
          </h2>
        }
      />
    </div>
  );
}
