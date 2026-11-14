import Link from 'next/link';
import type { PublicService } from '@/lib/types';

export function ServiceCard({ service, index }: { service: PublicService; index: number }) {
  return (
    <Link
      href={`/services/${service.slug}`}
      className="group flex flex-col rounded-lg border border-green-light bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-green hover:shadow-md"
    >
      <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-green-light font-display text-lg font-black text-green transition group-hover:bg-green group-hover:text-white">
        {index + 1}
      </span>
      <h3 className="font-display text-base font-extrabold uppercase leading-snug group-hover:text-green">
        {service.title}
      </h3>
      {service.summary && <p className="mt-2 line-clamp-3 text-sm text-muted">{service.summary}</p>}
      <span className="mt-3 text-xs font-bold uppercase tracking-wide text-green opacity-0 transition group-hover:opacity-100">
        Découvrir →
      </span>
    </Link>
  );
}
