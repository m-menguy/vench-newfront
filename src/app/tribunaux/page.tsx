import type { Metadata } from "next";
import Link from "next/link";

import { PageHeading } from "@/components/PageHeading";
import { tribunaux } from "@/data/referentiel";
import { construireMetadata } from "@/lib/seo";

export const metadata: Metadata = construireMetadata({
  titre: "Liste des tribunaux judiciaires en France",
  description:
    "Annuaire des tribunaux judiciaires de France où se tiennent les ventes aux enchères immobilières : consultez les ventes à venir par tribunal.",
  chemin: "/tribunaux",
});

export default function TribunauxPage() {
  return (
    <>
      <PageHeading titre="Annuaire des tribunaux judiciaires" miettes={[{ label: "Tribunaux" }]} />
      <ul className="container-site columns-2 gap-6 py-10 text-sm sm:columns-3 lg:columns-5">
        {tribunaux.map((t) => (
          <li key={t.code} className="break-inside-avoid py-0.5">
            <Link href={`/ventes?tribunal=${encodeURIComponent(t.code)}`} className="hover:text-brand">
              TJ de {t.nom}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
