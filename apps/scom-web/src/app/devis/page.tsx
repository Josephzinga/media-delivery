import type { Metadata } from 'next';
import { apiGet } from '@/lib/api';
import type { PublicService } from '@/lib/types';
import { QuoteForm } from '@/components/QuoteForm';

export const metadata: Metadata = {
  title: 'Demander un devis',
  description: 'Décrivez votre besoin (communication, audiovisuel, événementiel…) et recevez une proposition de SCOM.',
};

// Le domaine est pré-sélectionné quand on arrive depuis une page service (/devis?service=slug)
export default async function DevisPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service } = await searchParams;
  const services = await apiGet<PublicService[]>('/public/services', ['services']);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="mb-1 text-sm font-bold uppercase tracking-widest text-green">Devis gratuit</p>
      <h1 className="mb-4 font-display text-3xl font-black uppercase md:text-4xl">Demander un devis</h1>
      <p className="mb-8 text-muted">
        Décrivez votre besoin : domaine concerné, budget indicatif, date souhaitée. Notre équipe vous
        répond avec une proposition détaillée.
      </p>
      <QuoteForm services={services ?? []} initialService={service} />
    </div>
  );
}
