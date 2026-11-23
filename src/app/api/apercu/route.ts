import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";

import { apercuValide } from "@/lib/secret";

// GET /api/apercu?slug=…&exp=…&sig=… : lien « Aperçu sur le site » du back office.
// Active le mode brouillon (cookie) puis ouvre l'article, même non publié. Lien valable une heure.
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const slug = sp.get("slug") ?? "";
  if (!/^[a-z0-9-]+$/.test(slug) || !apercuValide(slug, sp.get("exp") ?? "", sp.get("sig") ?? "")) {
    return new Response("Lien d'aperçu invalide ou expiré : relancez l'aperçu depuis le back office.", { status: 401 });
  }
  (await draftMode()).enable();
  redirect(`/blog/${slug}`);
}
