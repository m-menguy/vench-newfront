import type { Metadata } from "next";
import Link from "next/link";

import { PageHeading } from "@/components/PageHeading";
import { titreComplet } from "@/components/VenteCard";
import { formatDateLongue, formatPrix } from "@/lib/format";
import type { Vente } from "@/lib/types";
import { construireMetadata } from "@/lib/seo";
import { getTribunal, getVentesAVenir } from "@/lib/ventes";

export const metadata: Metadata = construireMetadata({
  titre: "Calendrier des ventes aux enchères par tribunal judiciaire",
  description:
    "Le calendrier des audiences de ventes aux enchères immobilières, jour par jour et par tribunal judiciaire, avec les mises à prix.",
  chemin: "/calendrier",
});

export default async function CalendrierPage() {
  const ventes = await getVentesAVenir();

  // Regroupement par date d'audience puis par tribunal
  const parDate = new Map<string, Map<string, Vente[]>>();
  for (const v of ventes) {
    const parTribunal = parDate.get(v.dateVente) ?? new Map<string, Vente[]>();
    parTribunal.set(v.tribunalCode, [...(parTribunal.get(v.tribunalCode) ?? []), v]);
    parDate.set(v.dateVente, parTribunal);
  }

  return (
    <>
      <PageHeading titre="Calendrier des ventes" sousTitre="Par date d'audience et tribunal judiciaire" miettes={[{ label: "Calendrier" }]} />
      <div className="container-site space-y-10 py-10">
        {[...parDate].map(([date, parTribunal]) => (
          <section key={date}>
            <h2 className="mb-4 border-b-2 border-brand pb-2 text-xl font-bold first-letter:uppercase">
              {formatDateLongue(date)}
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {[...parTribunal].map(([code, liste]) => (
                <div key={code} className="rounded-lg border border-line p-4">
                  <h3 className="mb-2 font-bold">TJ de {getTribunal(code)?.nom ?? code}</h3>
                  <ul className="divide-y divide-line text-sm">
                    {liste.map((v) => (
                      <li key={v.id} className="flex justify-between gap-4 py-2">
                        <Link href={`/ventes/${v.slug}`} className="hover:text-brand">
                          {titreComplet(v)}
                        </Link>
                        <span className="shrink-0 font-semibold text-brand">{formatPrix(v.miseAPrix)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
