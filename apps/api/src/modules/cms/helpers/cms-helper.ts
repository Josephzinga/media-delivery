import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  mediaKindSchema,
  publicMediaSchema,
  publicMediaVariantsSchema,
  type PublicMedia,
} from '@scom/shared';

export interface MediaRecord {
  id: string;
  key: string;
  kind: string;
  mime: string;
  width: number | null;
  height: number | null;
  alt: string | null;
  variants: unknown;
}

/**
 * Méthodes partagées par les services CMS.
 * Une méthode utilisée par un seul service reste privée dans ce service.
 */
@Injectable()
export class CmsHelper {
  private readonly logger = new Logger(CmsHelper.name);

  constructor(private readonly configService: ConfigService) {}

  toPublicMedia(media: MediaRecord | null): PublicMedia | null {
    if (!media) return null;

    const variants = publicMediaVariantsSchema.safeParse(media.variants);

    return publicMediaSchema.parse({
      id: media.id,
      url: this.toPublicMediaUrl(media.key),
      kind: mediaKindSchema.parse(media.kind),
      mime: media.mime,
      width: media.width,
      height: media.height,
      alt: media.alt,
      variants: variants.success ? variants.data : null,
    });
  }

  toPublicMediaUrl(key: string): string {
    if (/^https?:\/\//i.test(key) || key.startsWith('/')) return key;

    const baseUrl = this.configService
      .getOrThrow<string>('MEDIA_PUBLIC_URL')
      .replace(/\/$/, '');
    return `${baseUrl}/${key.replace(/^\/+/, '')}`;
  }

  async revalidate(tag: string): Promise<void> {
    const secret = this.configService.get<string>('REVALIDATE_SECRET');
    if (!secret) return;

    try {
      const response = await fetch(
        this.configService.getOrThrow<string>('PUBLIC_REVALIDATE_URL'),
        {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ secret, tag }),
        },
      );

      if (!response.ok) {
        this.logger.warn(
          `La revalidation du tag « ${tag} » a échoué avec le statut ${response.status}.`,
        );
      }
    } catch (error) {
      this.logger.warn(
        `La revalidation du tag « ${tag} » est indisponible : ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  hasPrismaCode(
    error: unknown,
    code: string,
  ): error is { code: string } {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === code
    );
  }

  /** P2005/P2025 sont gérés par chaque service (message métier spécifique). */
  toHttpException(
    error: unknown,
    options?: { coverMessage?: string },
  ): Error {
    if (
      error instanceof BadRequestException ||
      error instanceof ConflictException ||
      error instanceof NotFoundException
    ) {
      return error;
    }

    if (this.hasPrismaCode(error, 'P2002')) {
      return new ConflictException('Ce slug est déjà utilisé.');
    }

    if (this.hasPrismaCode(error, 'P2003')) {
      return new BadRequestException(
        options?.coverMessage ?? 'Une référence sélectionnée est invalide.',
      );
    }

    return error instanceof Error
      ? error
      : new Error('Échec de l’opération CMS.');
  }

  slugify(value: string): string {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 160);
  }

  async findAvailableSlug(
    base: string,
    exists: (slug: string) => Promise<unknown>,
    fallback = 'element',
  ): Promise<string> {
    const normalizedBase = base || fallback;
    let candidate = normalizedBase;
    let suffix = 2;

    while (await exists(candidate)) {
      candidate = `${normalizedBase}-${suffix}`;
      suffix += 1;
    }
    return candidate;
  }

  async assertSlugAvailable(
    slug: string,
    exists: (slug: string) => Promise<unknown>,
  ): Promise<void> {
    if (await exists(slug)) {
      throw new ConflictException('Ce slug est déjà utilisé.');
    }
  }
}
