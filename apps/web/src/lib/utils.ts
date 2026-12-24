import type { TenderType } from './types';

export { cn } from 'cn';

/** Extrait le texte d'un document Tiptap (ou d'une chaîne legacy). */
export function richTextToText(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (!value || typeof value !== 'object') return '';
  const node = value as { text?: string; content?: unknown[] };
  if (typeof node.text === 'string') return node.text;
  return (node.content ?? [])
    .map(richTextToText)
    .filter(Boolean)
    .join(' ');
}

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
