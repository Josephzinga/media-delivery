'use client';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

/** Lien externe d'un appel d'offres : incrémente le compteur de clics (preuve de diffusion) puis ouvre. */
export function TenderExternalLink({ slug, href, children }: { slug: string; href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        fetch(`${API}/public/tenders/${slug}/click`, { method: 'POST' }).catch(() => {});
      }}
      className="inline-block rounded bg-yellow px-5 py-2.5 font-bold uppercase text-ink shadow-sm transition hover:brightness-95"
    >
      {children}
    </a>
  );
}
