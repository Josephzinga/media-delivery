import type { Metadata } from 'next';
import Link from 'next/link';
import { apiGet } from '@/lib/api';
import type { PublicRealisation, PublicService } from '@/lib/types';
import { RealisationCard } from '@/components/RealisationCard';
import { EmptyState } from '@/components/EmptyState';
import { ScrollReveal } from '@/components/ScrollReveal';

export const metadata: Metadata = {
  title: 'Nos réalisations',
  description: 'Portfolio de SCOM : campagnes de communication, productions audiovisuelles, événements et projets livrés.',
};

export default async function RealisationsPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service } = await searchParams;
  const query = service ? `?service=${encodeURIComponent(service)}` : '';
  const [realisations, services] = await Promise.all([
    apiGet<PublicRealisation[]>(`/public/realisations${query}`, ['realisations']),
    apiGet<PublicService[]>('/public/services', ['services']),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <p className="mb-1 text-sm font-bold uppercase tracking-widest text-green">Portfolio</p>
      <h1 className="mb-6 font-display text-3xl font-black uppercase md:text-4xl">Nos réalisations</h1>

      <div className="mb-8 flex flex-wrap gap-2">
        <Link
          href="/realisations"
          className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase ${!service ? 'bg-green text-white' : 'bg-green-light text-green hover:bg-green hover:text-white'}`}
        >
          Tous
        </Link>
        {(services ?? []).map((s) => (
          <Link
            key={s.id}
            href={`/realisations?service=${s.slug}`}
            className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase ${service === s.slug ? 'bg-green text-white' : 'bg-green-light text-green hover:bg-green hover:text-white'}`}
          >
            {s.title}
          </Link>
        ))}
      </div>

      {realisations && realisations.length > 0 ? (
        <ScrollReveal className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {realisations.map((r) => (
            <RealisationCard key={r.id} realisation={r} />
          ))}
        </ScrollReveal>
      ) : (
        <EmptyState
          title="Aucune réalisation publiée dans cette catégorie"
          hint="Les projets terminés sont publiés ici depuis l'ERP (case « Publier dans les réalisations »)."
        />
      )}
    </div>
  );
}
