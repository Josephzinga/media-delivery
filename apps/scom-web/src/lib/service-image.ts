import type { PublicService } from "./types";

/**
 * Visuels de repli tant que l'ERP ne fournit pas de couverture pour un service.
 * Ils sont piochés dans `public/images` et servent d'illustration descriptive.
 */
export const SERVICE_FALLBACK_IMAGES = [
  "/images/1.png",
  "/images/3.png",
  "/images/african-american-blogger-reviewing-studio-light-camera.jpg",
  "/images/black-videographer-smiling-camera-editing-video-project-post-production-software-working-creative-studio-office.jpg",
  "/images/table-with-content-creator-stuff-camera-microphone-tripod-headphones-working-from-home.jpg",
  "/images/4.png",
  "/images/5.png",
  "/images/professional-video-camera-stand-with-monitors-table-studio-virtual-production.jpg",
];

/** Associe le visuel le plus descriptif possible d'après le titre ou le slug. */
const IMAGE_RULES: { test: RegExp; src: string }[] = [
  { test: /institution|entreprise|public/i, src: SERVICE_FALLBACK_IMAGES[0] },
  { test: /digital|web|r[ée]seaux|social/i, src: SERVICE_FALLBACK_IMAGES[1] },
  { test: /culturel|artistique|culture/i, src: SERVICE_FALLBACK_IMAGES[2] },
  { test: /phonograph|music|son/i, src: SERVICE_FALLBACK_IMAGES[3] },
  { test: /marque|promotion|brand/i, src: SERVICE_FALLBACK_IMAGES[4] },
  { test: /consult|conseil|strat[ée]g/i, src: SERVICE_FALLBACK_IMAGES[5] },
  { test: /audiovisuel|production|vid[ée]o|film/i, src: SERVICE_FALLBACK_IMAGES[6] },
  { test: /[ée]v[ée]nement|event/i, src: SERVICE_FALLBACK_IMAGES[7] },
];

/**
 * Renvoie l'image d'un service : sa couverture ERP si elle existe, sinon une
 * photo descriptive choisie par mots-clés, sinon une image de repli par index.
 */
export function resolveServiceImage(
  service: PublicService,
  index = 0,
): string {
  if (service.cover) {
    return (
      service.cover.variants?.lg ??
      service.cover.variants?.md ??
      service.cover.url
    );
  }
  const haystack = `${service.title} ${service.slug}`;
  return (
    IMAGE_RULES.find(({ test }) => test.test(haystack))?.src ??
    SERVICE_FALLBACK_IMAGES[index % SERVICE_FALLBACK_IMAGES.length]
  );
}
