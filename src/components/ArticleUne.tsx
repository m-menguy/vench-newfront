import Image from "next/image";
import Link from "next/link";

import { formatDate } from "@/lib/format";
import type { Article } from "@/lib/types";

/** Article mis à la une (en tête de la page Blog) */
export function ArticleUne({ article }: { article: Article }) {
  return (
    <article className="group relative mb-10 grid overflow-hidden rounded-2xl border border-line/70 bg-white shadow-[0_8px_24px_-16px_rgb(0_0_0/0.2)] transition duration-300 hover:shadow-[0_16px_40px_-16px_rgb(239_125_0/0.35)] md:grid-cols-[1.25fr_1fr]">
      <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-brand-soft via-brand-soft/60 to-white md:aspect-auto md:min-h-80">
        {article.image ? (
          <Image
            src={article.image}
            alt={article.imageAlt ?? ""}
            fill
            priority
            sizes="(min-width: 768px) 55vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <Image src="/img/logo.svg" alt="" width={180} height={38} className="absolute inset-0 m-auto opacity-20" />
        )}
      </div>
      <div className="flex flex-col justify-center p-7 sm:p-10">
        <p className="mb-4 flex items-center gap-3 text-xs">
          <span className="rounded-full bg-brand px-3 py-1 font-display font-semibold text-white">À la une</span>
          <span className="font-display font-semibold text-brand">{article.categorieCourte}</span>
        </p>
        <h2 className="mb-4 text-2xl leading-tight font-bold sm:text-3xl">
          <Link href={`/blog/${article.slug}`} className="after:absolute after:inset-0 group-hover:text-brand">
            {article.titre}
          </Link>
        </h2>
        <p className="mb-6 line-clamp-3 text-muted">{article.extrait}</p>
        <p className="mt-auto text-xs text-muted">
          <time dateTime={article.date}>{formatDate(article.date)}</time>
          {article.tempsLecture && ` · ${article.tempsLecture} min de lecture`}
        </p>
      </div>
    </article>
  );
}
