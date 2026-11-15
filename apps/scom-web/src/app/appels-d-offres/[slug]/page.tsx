import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { apiGet } from '@/lib/api';
import { formatDateFR, TENDER_TYPE_LABELS } from '@/lib/utils';
import type { PublicTender } from '@/lib/types';
import { RichText } from '@/components/RichText';
import { ShareButtons } from '@/components/ShareButtons';
import { TenderExternalLink } from '@/components/TenderExternalLink';

export const dynamicParams = true;

export async function generateStaticParams() {
  const tenders = await apiGet<PublicTender[]>('/public/tenders', ['tenders']);
  return (tenders ?? []).map((t) => ({ slug: t.slug }));
}

async function getTender(slug: string) {
  // L'API incrémente viewCount côté serveur à chaque appel (preuve de diffusion)
  return apiGet<PublicTender>(`/public/tenders/${slug}`, ['tenders']);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tender = await getTender(slug);
  if (!tender) return {};
  return { title: tender.title, description: `${TENDER_TYPE_LABELS[tender.type]} — ${tender.issuer}` };
}

export default async function TenderDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tender = await getTender(slug);
  if (!tender) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <nav className="mb-4 text-sm text-muted" aria-label="Fil d'Ariane">
        <Link href="/appels-d-offres" className="hover:text-green">← Tous les appels d’offres</Link>
      </nav>

      <div className="flex flex-wrap items-center gap-3">
        <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${tender.isOpen ? 'bg-green text-white' : 'bg-gray-200 text-gray-600'}`}>
          {tender.isOpen ? 'Ouvert' : 'Clos'}
        </span>
        <span className="text-xs font-bold uppercase tracking-wide text-green">
          {TENDER_TYPE_LABELS[tender.type]}
        </span>
      </div>

      <h1 className="mt-3 font-display text-3xl font-black uppercase leading-tight md:text-4xl">{tender.title}</h1>
      <p className="mt-2 text-muted">
        Organisme : <strong className="text-ink">{tender.issuer}</strong>
        {tender.reference && <> · Référence : {tender.reference}</>}
      </p>

      {tender.deadline && (
        <div className={`mt-6 rounded-lg p-4 font-bold ${tender.isOpen ? 'bg-yellow text-ink' : 'bg-gray-100 text-muted'}`}>
          {tender.isOpen
            ? `Date limite de dépôt des candidatures : ${formatDateFR(tender.deadline)}`
            : `Cet appel est clôturé depuis le ${formatDateFR(tender.deadline)}`}
        </div>
      )}

      {Boolean(tender.description) && (
        <section className="mt-8">
          <h2 className="mb-3 font-display text-lg font-extrabold uppercase text-green">Description</h2>
          <RichText body={tender.description} />
        </section>
      )}

      {Boolean(tender.conditions) && (
        <section className="mt-8">
          <h2 className="mb-3 font-display text-lg font-extrabold uppercase text-green">Conditions de participation</h2>
          <RichText body={tender.conditions} />
        </section>
      )}

      {tender.attachments.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 font-display text-lg font-extrabold uppercase text-green">Documents à télécharger</h2>
          <ul className="space-y-2">
            {tender.attachments.map((att) => (
              <li key={att.media.id}>
                <a
                  href={att.media.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded border border-green-light px-4 py-2 text-sm font-semibold text-green transition hover:bg-green-light"
                >
                  ⬇ {att.label ?? att.media.url.split('/').pop()}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-10 flex flex-wrap items-center gap-4">
        {tender.isOpen && tender.externalUrl && (
          <TenderExternalLink slug={tender.slug} href={tender.externalUrl}>
            Déposer ma candidature en ligne
          </TenderExternalLink>
        )}
        <ShareButtons title={tender.title} />
      </div>

      {(tender.contactName || tender.contactEmail || tender.contactPhone) && (
        <section className="mt-10 rounded-lg bg-green-light/50 p-6">
          <h2 className="mb-2 font-display text-sm font-extrabold uppercase text-green">Contact</h2>
          <p className="text-sm text-ink/80">
            {tender.contactName && <>{tender.contactName} · </>}
            {tender.contactEmail && <a className="font-semibold text-green hover:underline" href={`mailto:${tender.contactEmail}`}>{tender.contactEmail}</a>}
            {tender.contactEmail && tender.contactPhone && ' · '}
            {tender.contactPhone && <a className="font-semibold text-green hover:underline" href={`tel:${tender.contactPhone.replace(/\s/g, '')}`}>{tender.contactPhone}</a>}
          </p>
        </section>
      )}
    </div>
  );
}
