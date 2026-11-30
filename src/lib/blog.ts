import { cacheLife, cacheTag } from "next/cache";
import { draftMode } from "next/headers";

import { articles as articlesLocaux, categoriesArticles as categoriesLocales } from "@/data/articles";
import type { Article, CategorieArticle } from "@/lib/types";

// Blog : contenus gérés dans le CMS du back office (vench-newback), lus via son API publique.
//  - Les réponses sont mises en cache (tag « blog ») ; le back office vide ce cache à chaque publication
//    via /api/revalidation. À défaut, le cache expire au bout d'une heure (articles programmés compris).
//  - En mode brouillon (lien « Aperçu » du back office), les brouillons sont lus sans cache.
//  - Si le CMS est injoignable ou non configuré, on se rabat sur les articles importés (src/data/articles.json).
//
// Variables d'environnement : CMS_URL (ex. https://bo.vench.fr) et CMS_SECRET (identique à celui du back office).

const dev = process.env.NODE_ENV === "development";
export const CMS_URL = process.env.CMS_URL ?? (dev ? "http://localhost:3001" : undefined);
export const CMS_SECRET = process.env.CMS_SECRET ?? (dev ? "vench-cms-dev" : undefined);

type Reponse<T> = { ok: true; donnees: T } | { ok: false; introuvable: boolean };

async function appelerCms<T>(chemin: string, apercu = false): Promise<Reponse<T>> {
  if (!CMS_URL) return { ok: false, introuvable: false };
  try {
    const r = await fetch(`${CMS_URL}/api/public/blog${chemin}`, {
      headers: apercu && CMS_SECRET ? { authorization: `Bearer ${CMS_SECRET}` } : undefined,
      signal: AbortSignal.timeout(5000),
    });
    if (r.status === 404) return { ok: false, introuvable: true };
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return { ok: true, donnees: (await r.json()) as T };
  } catch (e) {
    console.warn(`[blog] CMS injoignable (${CMS_URL}${chemin}) : contenu local utilisé.`, e instanceof Error ? e.message : e);
    return { ok: false, introuvable: false };
  }
}

/** Mise en cache : 1 h si le CMS a répondu, 1 min si on s'est rabattu sur le contenu local (nouvel essai rapide) */
function cache(ok: boolean) {
  cacheTag("blog");
  if (ok) cacheLife("hours");
  else cacheLife("minutes");
}

const parCategorie = (categorie?: string) => (a: Article) => !categorie || a.categorie === categorie || a.categorieSlug === categorie;

/** Articles publiés, du plus récent au plus ancien, filtrables par catégorie (slug ou libellé). */
export async function getArticles({ categorie, limite }: { categorie?: string; limite?: number } = {}): Promise<Article[]> {
  "use cache";
  const sp = new URLSearchParams();
  if (categorie) sp.set("categorie", categorie);
  if (limite) sp.set("limite", String(limite));
  const r = await appelerCms<{ articles: Article[] }>(`/articles?${sp}`);
  cache(r.ok);
  if (r.ok) return r.donnees.articles;
  const liste = articlesLocaux.filter(parCategorie(categorie));
  return limite ? liste.slice(0, limite) : liste;
}

/** Article publié (ou brouillon en mode aperçu) */
export async function getArticle(slug: string): Promise<Article | undefined> {
  "use cache";
  // En mode brouillon, Next.js réexécute cette fonction à chaque requête, sans cache
  const { isEnabled: apercu } = await draftMode();
  const r = await appelerCms<{ article: Article }>(`/articles/${encodeURIComponent(slug)}${apercu ? "?apercu=1" : ""}`, apercu);
  cache(r.ok || r.introuvable);
  cacheTag(`blog:${slug}`);
  if (r.ok) return r.donnees.article;
  if (r.introuvable) return undefined;
  return articlesLocaux.find((a) => a.slug === slug);
}

/** Articles de la même catégorie (hors article courant). */
export async function getArticlesLies(article: Article, limite = 3) {
  const liste = await getArticles({ categorie: article.categorieSlug ?? article.categorie, limite: limite + 1 });
  return liste.filter((a) => a.slug !== article.slug).slice(0, limite);
}

/** Catégories, dans l'ordre défini au back office */
export async function getCategoriesArticles(): Promise<CategorieArticle[]> {
  "use cache";
  const r = await appelerCms<{ categories: CategorieArticle[] }>("/categories");
  cache(r.ok);
  return r.ok ? r.donnees.categories : categoriesLocales;
}

/** Minuscules sans accents ni balises, pour une recherche tolérante. */
const normaliser = (s: string) =>
  s
    .replace(/<[^>]+>/g, " ")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

/** Filtre les articles contenant tous les mots-clés (titre, chapô, catégorie ou corps). */
export function rechercherArticles(articles: Article[], recherche: string): Article[] {
  const mots = normaliser(recherche).split(/\s+/).filter(Boolean);
  if (mots.length === 0) return articles;
  return articles.filter((a) => {
    const texte = normaliser(`${a.titre} ${a.extrait} ${a.description} ${a.categorie} ${a.contenuHtml ?? ""}`);
    return mots.every((m) => texte.includes(m));
  });
}
