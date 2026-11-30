import Link from "next/link";
import { CoverImage } from "./CoverImage";
//import { formatDateFR } from '@/lib/utils';
import type { PublicArticle } from "@/lib/types";

export function ArticleCard({ article }: { article: PublicArticle }) {
  return (
    <Link
      href={`/actualites/${article.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-green-light bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <CoverImage
        media={article.cover}
        alt={article.title}
        className="aspect-[16/9] w-full"
      />
      <div className="flex grow flex-col p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-green">
          {article.categoryName ?? "Actualité"} · {article.publishedAt}
        </p>
        <h3 className="mt-1 font-display text-base font-extrabold leading-snug group-hover:text-green">
          {article.title}
        </h3>
        {article.excerpt && (
          <p className="mt-2 line-clamp-3 text-sm text-muted">
            {article.excerpt}
          </p>
        )}
      </div>
    </Link>
  );
}
