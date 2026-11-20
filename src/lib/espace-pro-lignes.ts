import type { LigneAnnonce } from "@/components/backoffice/TableauAnnonces";
import { date, euros, fmt, heure } from "@/components/backoffice/ui";
import { LIBELLE_STATUT, statutAnnonce, type Annonce } from "@/lib/espace-pro";

/** Ligne du tableau « Mes annonces », calculée côté serveur pour le jour `ref`. */
export function ligneAnnonce(a: Annonce, ref: string): LigneAnnonce {
  const statut = statutAnnonce(a, ref);
  return {
    id: a.id,
    titre: a.titre,
    adresse: `${a.adresse}, ${a.codePostal} ${a.ville}`,
    reference: a.reference,
    statut: statut === "a-venir" ? "a-venir" : "passee",
    libelleStatut: LIBELLE_STATUT[statut],
    tonStatut:
      statut === "a-venir" ? "bleu" : statut === "adjugee" ? "vert" : "gris",
    visible: a.visible,
    audience: `${date(a.audience.date)} à ${heure(a.audience.heure)}`,
    tribunal: a.tribunal,
    miseAPrix: euros(a.miseAPrix),
    vues: a.vues ? fmt(a.vues) : "–",
    clics: a.clics ? fmt(a.clics) : "–",
    contenu: `${a.documents.length} documents · ${a.photos.length} photos`,
    resultatASaisir: statut === "audience-passee",
  };
}
