import { apiGet } from '@/lib/api';
import type { PublicPage } from '@/lib/types';
import { RichText } from './RichText';

export async function LegalPage({ slug, fallbackTitle }: { slug: string; fallbackTitle: string }) {
  const page = await apiGet<PublicPage>(`/public/pages/${slug}`, ['pages']);
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-8 font-display text-3xl font-black uppercase md:text-4xl">
        {page?.title ?? fallbackTitle}
      </h1>
      {page?.body ? (
        <RichText body={page.body} />
      ) : (
        <p className="text-muted">
          Cette page sera complétée prochainement. Pour toute question, contactez-nous à{' '}
          <a href="mailto:scom.production223@gmail.com" className="text-green underline">scom.production223@gmail.com</a>.
        </p>
      )}
    </div>
  );
}
