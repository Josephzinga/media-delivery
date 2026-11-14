import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { apiGet } from '@/lib/api';
import type { PublicService } from '@/lib/types';
import { RichText } from '@/components/RichText';
import { CoverImage } from '@/components/CoverImage';

export const dynamicParams = true;

export async function generateStaticParams() {
  const services = await apiGet<PublicService[]>('/public/services', ['services']);
  return (services ?? []).map((s) => ({ slug: s.slug }));
}

async function getService(slug: string) {
  return apiGet<PublicService>(`/public/services/${slug}`, ['services']);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) return {};
  return {
    title: service.title,
    description: service.summary ?? service.tagline ?? undefined,
  };
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [service, allServices] = await Promise.all([
    getService(slug),
    apiGet<PublicService[]>('/public/services', ['services']),
  ]);
  if (!service) notFound();

  return (
    <div>
      <section className="relative overflow-hidden bg-green text-white">
        <div aria-hidden className="absolute -right-10 top-0 h-full w-20 rotate-12 bg-yellow/90" />
        <div aria-hidden className="absolute -right-16 top-0 h-full w-20 rotate-12 bg-red/90" />
        <div className="relative mx-auto max-w-6xl px-4 py-14">
          <p className="mb-2 text-sm font-bold uppercase tracking-widest text-yellow">Domaine d’expertise</p>
          <h1 className="max-w-3xl font-display text-3xl font-black uppercase leading-tight md:text-5xl">
            {service.title}
          </h1>
          {service.tagline && <p className="mt-3 max-w-2xl text-lg text-white/90">{service.tagline}</p>}
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {service.cover && (
            <CoverImage media={service.cover} alt={service.title} className="mb-8 aspect-[16/8] w-full rounded-lg" sizes="(max-width: 1024px) 100vw, 66vw" />
          )}
          {service.body ? (
            <RichText body={service.body} />
          ) : service.summary ? (
            <p className="leading-relaxed text-ink/80">{service.summary}</p>
          ) : null}
        </div>

        <aside className="space-y-6">
          {service.offerings.length > 0 && (
            <div className="rounded-lg bg-green-light/50 p-6">
              <h2 className="mb-4 font-display text-lg font-extrabold uppercase text-green">Nos prestations</h2>
              <ul className="space-y-2.5">
                {service.offerings.map((offering) => (
                  <li key={offering} className="flex items-start gap-2.5 text-sm font-medium text-ink/80">
                    <span aria-hidden className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-yellow text-xs font-black text-ink">✓</span>
                    {offering}
                  </li>
                ))}
              </ul>
              <Link
                href={`/devis?service=${service.slug}`}
                className="mt-6 block rounded bg-green px-5 py-2.5 text-center font-bold uppercase text-white transition hover:bg-green-dark"
              >
                Demander un devis
              </Link>
            </div>
          )}

          <nav className="rounded-lg border border-green-light p-6" aria-label="Autres domaines">
            <h2 className="mb-3 font-display text-sm font-extrabold uppercase text-green">Autres domaines</h2>
            <ul className="space-y-2">
              {(allServices ?? [])
                .filter((s) => s.slug !== service.slug)
                .map((s) => (
                  <li key={s.id}>
                    <Link href={`/services/${s.slug}`} className="text-sm font-semibold text-ink/70 underline-offset-4 hover:text-green hover:underline">
                      {s.title}
                    </Link>
                  </li>
                ))}
            </ul>
          </nav>
        </aside>
      </div>
    </div>
  );
}
