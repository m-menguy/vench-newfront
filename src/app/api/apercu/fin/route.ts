import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";

// GET /api/apercu/fin : quitte le mode aperçu (bandeau des articles en aperçu).
export async function GET(request: NextRequest) {
  (await draftMode()).disable();
  const retour = request.headers.get("referer");
  const chemin = retour ? new URL(retour).pathname : "/blog";
  redirect(chemin.startsWith("/blog") ? chemin : "/blog");
}
