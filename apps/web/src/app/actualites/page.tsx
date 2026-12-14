import type { Metadata } from 'next';
import { apiGet } from '@/lib/api';
import type { PublicArticle } from '@/lib/types';
import { ArticleCard } from '@/components/ArticleCard';
import { EmptyState } from '@/components/EmptyState';
import { ScrollReveal } from '@/components/ScrollReveal';

export const metadata: Metadata = {
  title: 'Actualités',
  description: 'Actualités de SCOM : projets, événements, coulisses de production et vie de l’agence.',
};

export default async function ArticlesPage() {
  const articles = await apiGet<PublicArticle[]>('/public/articles', ['articles']);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <p className="mb-1 text-sm font-bold uppercase tracking-widest text-green">Blog</p>
      <h1 className="mb-10 font-display text-3xl font-black uppercase md:text-4xl">Actualités</h1>
      {articles && articles.length > 0 ? (
        <ScrollReveal className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <ArticleCard key={a.id} article={a} />
          ))}
        </ScrollReveal>
      ) : (
        <EmptyState title="Aucune actualité publiée pour le moment" />
      )}
    </div>
  );
}
