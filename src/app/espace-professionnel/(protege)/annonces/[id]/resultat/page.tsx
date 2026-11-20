import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { FormulaireResultat } from "@/components/backoffice/FormulaireResultat";
import {
  carte,
  date,
  euros,
  heure,
  LienRetour,
  Vignette,
} from "@/components/backoffice/ui";
import { getAnnonce, getAnnonces } from "@/lib/espace-pro";
import { exigerProfessionnel } from "@/lib/session";

/** Annonces du cabinet connues au build (le menu du site lit l'URL, qui doit donc être prérendue). */
export async function generateStaticParams() {
  return (await getAnnonces()).map((a) => ({ id: String(a.id) }));
}

export const metadata: Metadata = { title: "Saisir le résultat de la vente" };

async function Contenu({ id: idPromise }: { id: Promise<string> }) {
  const id = await idPromise;
  await exigerProfessionnel(`/espace-professionnel/annonces/${id}/resultat`);
  const a = await getAnnonce(Number(id));
  if (!a) notFound();

  return (
    <div className="max-w-3xl space-y-6">
      <LienRetour href="/espace-professionnel/annonces">
        Retour à mes annonces
      </LienRetour>
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Saisir le résultat de la vente
        </h1>
        <p className="mt-1 text-sm text-muted">
          Indiquez l&apos;issue de l&apos;audience. Le résultat s&apos;affiche
          sur l&apos;annonce et dans les résultats d&apos;adjudication de Vench.
        </p>
      </div>

      <div className={`${carte} flex flex-wrap items-center gap-4 p-4`}>
        <Vignette className="h-14 w-16" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">
            {a.type} · {a.surface} m²
          </p>
          <p className="text-xs text-muted">
            {a.adresse}, {a.codePostal} {a.ville} · Réf. {a.reference}
          </p>
        </div>
        <div className="text-sm">
          <p className="text-xs text-muted">Audience</p>
          <p className="font-bold">
            {date(a.audience.date)} à {heure(a.audience.heure)}
          </p>
          <p className="text-xs text-muted">{a.tribunal}</p>
        </div>
        <div className="text-sm">
          <p className="text-xs text-muted">Mise à prix</p>
          <p className="font-bold">{euros(a.miseAPrix)}</p>
        </div>
      </div>

      <FormulaireResultat
        annonce={a.id}
        miseAPrix={a.miseAPrix}
        resume={`${a.type} · ${a.ville} · audience du ${date(a.audience.date)}`}
      />
    </div>
  );
}

export default function ResultatPage({
  params,
}: PageProps<"/espace-professionnel/annonces/[id]/resultat">) {
  return (
    <Suspense
      fallback={
        <div aria-hidden className="h-64 animate-pulse rounded-2xl bg-white" />
      }
    >
      <Contenu id={params.then((p) => p.id)} />
    </Suspense>
  );
}
