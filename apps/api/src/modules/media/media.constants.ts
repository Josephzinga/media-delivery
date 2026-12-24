/** Taille maximale d’une image de couverture (5 Mo). */
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

/** Formats acceptés pour les médias image du CMS. */
export const IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
] as const;

export const IMAGE_EXTENSIONS: Record<(typeof IMAGE_MIME_TYPES)[number], string> =
  {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/avif': '.avif',
    'image/gif': '.gif',
  };

/** Taille maximale d'un document PDF joint à une page (20 Mo). */
export const MAX_DOCUMENT_SIZE = 20 * 1024 * 1024;

export const DOCUMENT_MIME_TYPES = ['application/pdf'] as const;
