import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  mediaKindSchema,
  publicMediaSchema,
  publicMediaVariantsSchema,
  slugSchema,
  type PublicMedia,
} from '@scom/shared';
import { randomUUID } from 'node:crypto';
import type { Readable } from 'node:stream';
import { PrismaService } from '../../prisma/prisma.service.js';
import {
  DOCUMENT_MIME_TYPES,
  IMAGE_EXTENSIONS,
  IMAGE_MIME_TYPES,
  MAX_DOCUMENT_SIZE,
  MAX_IMAGE_SIZE,
} from './media.constants.js';
import { Client } from 'minio';
import { MINIO_CLIENT } from '../../constant/minio.constant.js';

interface MediaRecord {
  id: string;
  key: string;
  kind: string;
  mime: string;
  width: number | null;
  height: number | null;
  alt: string | null;
  variants: unknown;
}

type SupportedImageMime = (typeof IMAGE_MIME_TYPES)[number];

@Injectable()
export class MediaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    @Inject(MINIO_CLIENT) private readonly minio: Client,
  ) {}

  async uploadImage(
    file: Express.Multer.File | undefined,
    alt?: string,
  ): Promise<PublicMedia> {
    if (!file) {
      throw new BadRequestException('Aucune image n’a été reçue.');
    }

    if (!this.isSupportedImageMime(file.mimetype)) {
      throw new BadRequestException(
        'Format non pris en charge. Utilisez une image JPG, PNG, WebP, AVIF ou GIF.',
      );
    }

    if (file.size > MAX_IMAGE_SIZE) {
      throw new BadRequestException(
        'L’image dépasse la taille maximale de 5 Mo.',
      );
    }

    const bucket = this.getBucket();
    const key = `services-${randomUUID()}${IMAGE_EXTENSIONS[file.mimetype]}`;

    await this.ensureBucket(bucket);

    await this.minio.putObject(bucket, key, file.buffer, file.size, {
      'Content-Type': file.mimetype,
    });

    try {
      const media = await this.prisma.media.create({
        data: {
          key,
          kind: 'IMAGE',
          mime: file.mimetype,
          size: file.size,
          alt: alt?.trim() || null,
          isPublic: true,
        },
      });

      return this.toPublicMedia(media);
    } catch (error) {
      // Évite un objet orphelin dans MinIO si l’écriture en base échoue.
      await this.minio.removeObject(bucket, key).catch(() => undefined);
      throw error;
    }
  }

  /**
   * Média d'un élément de page : stocké dans le bucket sous `slug/mediaId`
   * (sans extension, le type MIME est conservé en base et dans les métadonnées).
   */
  async uploadPageMedia(
    slug: string,
    file: Express.Multer.File | undefined,
    alt?: string,
  ): Promise<PublicMedia> {
    const validSlug = slugSchema.parse(slug);
    if (!file) {
      throw new BadRequestException('Aucun fichier n’a été reçu.');
    }

    const isImage = this.isSupportedImageMime(file.mimetype);
    const isDocument = (DOCUMENT_MIME_TYPES as readonly string[]).includes(
      file.mimetype,
    );
    if (!isImage && !isDocument) {
      throw new BadRequestException(
        'Format non pris en charge. Utilisez une image JPG, PNG, WebP, AVIF, GIF ou un PDF.',
      );
    }

    const maxSize = isImage ? MAX_IMAGE_SIZE : MAX_DOCUMENT_SIZE;
    if (file.size > maxSize) {
      throw new BadRequestException(
        `Le fichier dépasse la taille maximale de ${isImage ? 5 : 20} Mo.`,
      );
    }

    const mediaId = randomUUID();
    const key = `${validSlug}/${mediaId}`;
    const bucket = this.getBucket();

    await this.ensureBucket(bucket);
    await this.minio.putObject(bucket, key, file.buffer, file.size, {
      'Content-Type': file.mimetype,
    });

    try {
      const media = await this.prisma.media.create({
        data: {
          key,
          kind: isImage ? 'IMAGE' : 'DOCUMENT',
          mime: file.mimetype,
          size: file.size,
          alt: alt?.trim() || null,
          isPublic: true,
        },
      });
      return this.toPublicMedia(media);
    } catch (error) {
      await this.minio.removeObject(bucket, key).catch(() => undefined);
      throw error;
    }
  }

  async updateAlt(id: string, alt?: string): Promise<PublicMedia> {
    const normalizedAlt = alt?.trim() || null;

    try {
      const media = await this.prisma.media.update({
        where: { id },
        data: { alt: normalizedAlt },
      });
      return this.toPublicMedia(media);
    } catch {
      throw new NotFoundException('Média introuvable.');
    }
  }

  async getObject(key: string): Promise<{
    stream: Readable;
    stat: { size: number; metaData: Record<string, string> };
  }> {
    if (
      !/^[a-zA-Z0-9][a-zA-Z0-9._/-]*$/.test(key) ||
      key.includes('..') ||
      key.endsWith('/')
    ) {
      throw new NotFoundException('Média introuvable.');
    }

    const bucket = this.getBucket();

    try {
      const stat = await this.minio.statObject(bucket, key);
      const stream = await this.minio.getObject(bucket, key);
      return {
        stream,
        stat: {
          size: stat.size,
          metaData: (stat.metaData ?? {}) as Record<string, string>,
        },
      };
    } catch {
      throw new NotFoundException('Média introuvable.');
    }
  }

  private getBucket(): string {
    return this.configService.get<string>('MINIO_BUCKET') ?? 'media-bucket';
  }

  private async ensureBucket(bucket: string): Promise<void> {
    const exists = await this.minio.bucketExists(bucket);
    if (!exists) await this.minio.makeBucket(bucket);
  }

  private toPublicMedia(media: MediaRecord): PublicMedia {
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

  private toPublicMediaUrl(key: string): string {
    if (/^https?:\/\//i.test(key) || key.startsWith('/')) return key;

    const baseUrl = this.configService
      .getOrThrow<string>('MEDIA_PUBLIC_URL')
      .replace(/\/$/, '');
    return `${baseUrl}/${key.replace(/^\/+/, '')}`;
  }

  private isSupportedImageMime(mime: string): mime is SupportedImageMime {
    return (IMAGE_MIME_TYPES as readonly string[]).includes(mime);
  }
}
