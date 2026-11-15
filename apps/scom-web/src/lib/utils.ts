import type { TenderType } from './types';

export { cn } from 'cn';

export const TENDER_TYPE_LABELS: Record<TenderType, string> = {
  TENDER: 'Appel d’offres',
  CALL_FOR_APPLICATIONS: 'Appel à candidatures',
  CALL_FOR_INTEREST: 'Appel à manifestation d’intérêt',
  NOTICE: 'Avis',
};

/** Formate une date API pour l’affichage public en français. */
export function formatDateFR(
  value: string | Date | null | undefined,
): string {
  if (!value) return '';

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
