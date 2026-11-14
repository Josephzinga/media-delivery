import type { PublicSettings } from './types';

export function localBusinessJsonLd(settings: PublicSettings) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: settings.agencyName,
    slogan: settings.slogan,
    email: settings.email,
    telephone: settings.phones,
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings.address,
      addressLocality: 'Bamako',
      addressCountry: 'ML',
    },
    sameAs: Object.values(settings.socials).filter(Boolean),
  };
}
