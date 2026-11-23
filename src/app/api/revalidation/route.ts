import { revalidateTag } from "next/cache";

import { CMS_SECRET } from "@/lib/blog";
import { egal } from "@/lib/secret";

// POST /api/revalidation : appelé par le back office après chaque modification du blog.
// En-tête Authorization: Bearer <CMS_SECRET> ; corps { "tags": ["blog", "blog:<slug>"] }.
export async function POST(request: Request) {
  const entete = request.headers.get("authorization") ?? "";
  if (!CMS_SECRET || !entete.startsWith("Bearer ") || !egal(entete.slice(7), CMS_SECRET)) {
    return Response.json({ erreur: "Non autorisé." }, { status: 401 });
  }
  const corps = (await request.json().catch(() => ({}))) as { tags?: unknown };
  const tags = (Array.isArray(corps.tags) ? corps.tags : ["blog"]).filter((t): t is string => typeof t === "string" && /^blog(:[a-z0-9-]+)?$/.test(t));
  // Expiration immédiate : la prochaine visite affiche la nouvelle version
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return Response.json({ revalide: tags, le: new Date().toISOString() });
}
