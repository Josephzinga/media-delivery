import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { apiGet } from '@/lib/api';
import { formatDateFR } from '@/lib/utils';
import type { PublicRealisation } from '@/lib/types';
import { RichText } from '@/components/RichText';
import { CoverImage } from '@/components/CoverImage';

export const dynamicParams = true;

export async function generateStaticParams() {
  const realisations = await apiGet<PublicRealisation[]>('/public/realisations', ['realisations']);
  return (realisations ?? []).map((r) => ({ slug: r.slug }));
}

async function getRealisation(slug: string) {
  return apiGet<PublicRealisation>(`/public/realisations/${slug}`, ['realisations']);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const r = await getRealisation(slug);
  if (!r) return {};
  return { title: r.title, description: r.summary ?? undefined };
}

export default async function RealisationDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const realisation = await getRealisation(slug);
  if (!realisation) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <nav className="mb-4 text-sm text-muted" aria-label="Fil d'Ariane">
        <Link href="/realisations" className="hover:text-green">← Retour aux réalisations</Link>
      </nav>
      {realisation.serviceTitle && (
        <p className="mb-1 text-sm font-bold uppercase tracking-widest text-green">{realisation.serviceTitle}</p>
      )}
      <h1 className="font-display text-3xl font-black uppercase md:text-4xl">{realisation.title}</h1>
      <p className="mt-2 text-sm text-muted">
        {realisation.clientName && <span>Client : {realisation.clientName} · </span>}
        {realisation.completedOn && <span>Livrée le {formatDateFR(realisation.completedOn)}</span>}
      </p>

      <CoverImage
        media={realisation.cover}
        alt={realisation.title}
        className="mt-8 aspect-[16/9] w-full rounded-lg"
        sizes="(max-width: 896px) 100vw, 896px"
      />

      {realisation.videoUrl && (
        <div className="mt-8">
          {/* Vidéo YouTube lazy-loadée : pas de vidéo lourde dans le hero (connexion variable) */}
          <div className="aspect-video w-full overflow-hidden rounded-lg border border-green-light">
            <iframe
              src={realisation.videoUrl}
              title={`Vidéo — ${realisation.title}`}
              loading="lazy"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
        </div>
      )}

      {Boolean(realisation.body) && (
        <div className="mt-8">
          <RichText body={realisation.body} />
        </div>
      )}

      {(realisation.gallery?.length ?? 0) > 0 && (
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">
          {(realisation.gallery ?? []).map((media) => (
            <div key={media.id} className="relative aspect-square overflow-hidden rounded-lg">
              <Image
                src={media.url}
                alt={media.alt ?? `Photo du projet ${realisation.title}`}
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      )}

      <div className="mt-10 rounded-lg bg-yellow p-6 text-center">
        <p className="font-display text-lg font-black uppercase">Un projet simulaire en tête ?</p>
        <Link href="/devis" className="mt-3 inline-block rounded bg-ink px-6 py-2.5 font-bold uppercase text-white">
          Demander un devis
        </Link>
      </div>
    </div>
  );
}
