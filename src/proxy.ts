import { NextResponse, type NextRequest } from "next/server";

import { departements } from "@/data/referentiel";

// Redirections 301 des anciennes URL de départements et de ventes de vench.fr.
// Les noms de départements y apparaissent avec des variantes (accents, majuscules, encodage) :
// on les normalise avant de chercher le département correspondant.

const normaliser = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const slugs = new Set(departements.map((d) => d.slug));

export function proxy(request: NextRequest) {
  let chemin: string;
  try {
    chemin = decodeURIComponent(request.nextUrl.pathname);
  } catch {
    return NextResponse.next();
  }

  const departement = chemin.match(/^\/ventes-aux-encheres-par-departement-(.+)\.html$/i);
  if (departement) {
    const slug = normaliser(departement[1]);
    return NextResponse.redirect(new URL(slugs.has(slug) ? `/departements/${slug}` : "/ventes", request.url), 301);
  }

  // vente-166679-un-local-commercial-paris.html -> /ventes/166679-un-local-commercial-paris
  const vente = chemin.match(/^\/vente-(\d+-[^/]+)\.html$/i);
  if (vente) return NextResponse.redirect(new URL(`/ventes/${vente[1]}`, request.url), 301);

  return NextResponse.next();
}

export const config = {
  // Uniquement les anciennes URL concernées
  matcher: ["/ventes-aux-encheres-par-departement-:nom", "/vente-:reste"],
};
