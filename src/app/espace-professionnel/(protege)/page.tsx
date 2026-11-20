import {
  ListeVentesBackOffice,
  type LigneVente,
} from "@/components/backoffice/ListeVentes";
import { formatDate, formatPrix } from "@/lib/format";
import type { Vente } from "@/lib/types";
import { getResultats, getTribunal, getVentesAVenir } from "@/lib/ventes";

function ligne(v: Vente): LigneVente {
  const tribunal = getTribunal(v.tribunalCode);
  return {
    id: v.id,
    slug: v.slug,
    date: formatDate(v.dateVente),
    heure: v.heureVente.replace(":", " h ").replace(/ h 00$/, " h"),
    titre: v.titre,
    adresse: `${v.ville} (${v.codePostal})`,
    tribunal: tribunal ? `TJ ${tribunal.nom}` : "Tribunal judiciaire",
    miseAPrix: formatPrix(v.miseAPrix),
    adjudication:
      v.prixAdjudication !== undefined
        ? formatPrix(v.prixAdjudication)
        : undefined,
  };
}

export default async function BackOfficeVentesPage() {
  const [enCours, passees] = await Promise.all([
    getVentesAVenir(),
    getResultats(),
  ]);
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Mes ventes</h1>
      <ListeVentesBackOffice
        enCours={enCours.map(ligne)}
        passees={passees.map(ligne)}
      />
    </>
  );
}
