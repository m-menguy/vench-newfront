import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { CMS_SECRET } from "@/lib/blog";

/** Comparaison à temps constant */
export function egal(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Vérifie la signature d'un lien d'aperçu émis par le back office (HMAC du slug et de l'expiration) */
export function apercuValide(slug: string, exp: string, sig: string) {
  if (!CMS_SECRET || !/^\d+$/.test(exp) || Number(exp) < Date.now() / 1000) return false;
  const attendu = createHmac("sha256", CMS_SECRET).update(`${slug}.${exp}`).digest("hex");
  return egal(sig, attendu);
}
