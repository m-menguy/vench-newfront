import Image from "next/image";
import Link from "next/link";

import { formatDate } from "@/lib/format";
import type { Article, CategorieArticle } from "@/lib/types";

/** Libellés courts des catégories, pour les étiquettes. */
export const libelleCategorie: Record<CategorieArticle, string> = {
  "Guide des ventes aux enchères immobilières": "Guide",
  Actualités: "Actualités",
  "Zoom sur les enchères régionales": "Zoom régional",
};

export function ArticleCard({ article, index = 0 }: { article: Article; index?: number }) {
  return (
    <article
      className="reveal group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line/70 bg-white shadow-[0_8px_24px_-16px_rgb(0_0_0/0.2)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_-16px_rgb(239_125_0/0.35)]"
      style={{ "--reveal-index": index % 3 } as React.CSSProperties}
    >
      {/* Bandeau : image de couverture, ou dégradé de la marque à défaut */}
      <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-brand-soft via-brand-soft/60 to-white">
        {article.image ? (
          <Image
            src={article.image}
            alt=""
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <Image src="/img/logo.svg" alt="" width={140} height={30} className="absolute inset-0 m-auto opacity-20" />
        )}
        <span className="absolute top-4 left-4 rounded-full bg-white/90 px-3 py-1 font-display text-xs font-semibold text-brand backdrop-blur">
          {libelleCategorie[article.categorie]}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <time dateTime={article.date} className="text-xs text-muted">
          {formatDate(article.date)}
        </time>
        <h3 className="mt-2 mb-3 text-lg leading-snug font-bold">
          {/* Lien étiré : toute la carte est cliquable */}
          <Link href={`/blog/${article.slug}`} className="after:absolute after:inset-0 group-hover:text-brand">
            {article.titre}
          </Link>
        </h3>
        <p className="mb-6 line-clamp-2 text-sm text-muted">{article.extrait}</p>
        <span className="mt-auto inline-flex items-center gap-2 font-display text-sm font-semibold text-brand">
          Lire l&apos;article
          <svg
            viewBox="0 0 24 24"
            className="size-4 transition-transform duration-300 group-hover:translate-x-1"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            aria-hidden
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
      </div>
    </article>
  );
}
