import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { apiGet } from '@/lib/api';
import { formatDateFR } from '@/lib/utils';
import type { PublicArticle } from '@/lib/types';
import { RichText } from '@/components/RichText';
import { CoverImage } from '@/components/CoverImage';
import { ShareButtons } from '@/components/ShareButtons';

export const dynamicParams = true;

export async function generateStaticParams() {
  const articles = await apiGet<PublicArticle[]>('/public/articles', ['articles']);
  return (articles ?? []).map((a) => ({ slug: a.slug }));
}

async function getArticle(slug: string) {
  return apiGet<PublicArticle>(`/public/articles/${slug}`, ['articles']);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return {};
  return { title: article.title, description: article.excerpt ?? undefined };
}

export default async function ArticleDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <nav className="mb-4 text-sm text-muted" aria-label="Fil d'Ariane">
        <Link href="/actualites" className="hover:text-green">← Toutes les actualités</Link>
      </nav>
      <p className="text-xs font-bold uppercase tracking-wide text-green">
        {article.categoryName ?? 'Actualité'} · {formatDateFR(article.publishedAt)}
        {article.authorName && ` · ${article.authorName}`}
      </p>
      <h1 className="mt-2 font-display text-3xl font-black uppercase leading-tight md:text-4xl">{article.title}</h1>
      {article.cover && (
        <CoverImage media={article.cover} alt={article.title} className="mt-8 aspect-[16/9] w-full rounded-lg" sizes="(max-width: 768px) 100vw, 768px" />
      )}
      <div className="mt-8">
        <RichText body={article.body} />
      </div>
      <div className="mt-10 border-t border-green-light pt-6">
        <ShareButtons title={article.title} />
      </div>
    </article>
  );
}
