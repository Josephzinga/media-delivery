import type { MetadataRoute } from 'next';
import { apiGet } from '@/lib/api';
import type { PublicArticle, PublicRealisation, PublicService, PublicTender } from '@/lib/types';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/a-propos',
    '/services',
    '/realisations',
    '/appels-d-offres',
    '/actualites',
    '/contact',
    '/devis',
    '/mentions-legales',
    '/politique-confidentialite',
  ].map((path) => ({ url: `${base}${path}`, lastModified: now }));

  const [services, realisations, tenders, articles] = await Promise.all([
    apiGet<PublicService[]>('/public/services', ['services'], 3600),
    apiGet<PublicRealisation[]>('/public/realisations', ['realisations'], 3600),
    apiGet<PublicTender[]>('/public/tenders', ['tenders'], 3600),
    apiGet<PublicArticle[]>('/public/articles', ['articles'], 3600),
  ]);

  const dynamicRoutes: MetadataRoute.Sitemap = [
    ...(services ?? []).map((s) => ({ url: `${base}/services/${s.slug}`, lastModified: now })),
    ...(realisations ?? []).map((r) => ({ url: `${base}/realisations/${r.slug}`, lastModified: now })),
    ...(tenders ?? []).map((t) => ({ url: `${base}/appels-d-offres/${t.slug}`, lastModified: now })),
    ...(articles ?? []).map((a) => ({ url: `${base}/actualites/${a.slug}`, lastModified: now })),
  ];

  return [...staticRoutes, ...dynamicRoutes];
}
