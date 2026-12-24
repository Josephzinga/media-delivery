import { Injectable, NotFoundException } from '@nestjs/common';
import {
  cmsServiceSchema,
  publicServiceSchema,
  type CmsService as CmsServiceDto,
  type PublicService,
  type RichTextDocument,
  type ServiceFormSchema,
  textToRichTextDoc,
} from '@scom/shared';
import { Prisma } from '../../../prisma/db/generated/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import {
  CmsHelper,
  type MediaRecord,
} from '../helpers/cms-helper.js';

interface ServiceRecord {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  summary: unknown;
  body: unknown;
  offerings: string[];
  coverId: string | null;
  sortOrder: number;
  status: string;
  publishAt: Date | null;
  unpublishAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  cover: MediaRecord | null;
}

@Injectable()
export class ServicesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly helper: CmsHelper,
  ) {}

  async listPublicServices(): Promise<PublicService[]> {
    const now = new Date();
    const services = await this.prisma.service.findMany({
      where: {
        status: 'PUBLISHED',
        AND: [
          { OR: [{ publishAt: null }, { publishAt: { lte: now } }] },
          { OR: [{ unpublishAt: null }, { unpublishAt: { gt: now } }] },
        ],
      },
      include: { cover: true },
      orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
    });
    return services.map((service) => this.toPublicService(service));
  }

  async getPublicService(slug: string): Promise<PublicService | null> {
    const now = new Date();
    const service = await this.prisma.service.findFirst({
      where: {
        slug,
        status: 'PUBLISHED',
        AND: [
          { OR: [{ publishAt: null }, { publishAt: { lte: now } }] },
          { OR: [{ unpublishAt: null }, { unpublishAt: { gt: now } }] },
        ],
      },
      include: { cover: true },
    });

    return service ? this.toPublicService(service) : null;
  }

  async listServices(): Promise<CmsServiceDto[]> {
    const services = await this.prisma.service.findMany({
      include: { cover: true },
      orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
    });
    return services.map((service) => this.toCmsService(service));
  }

  async getService(id: string): Promise<CmsServiceDto> {
    const service = await this.prisma.service.findUnique({
      where: { id },
      include: { cover: true },
    });
    if (!service) throw new NotFoundException('Service introuvable.');
    return this.toCmsService(service);
  }

  async createService(input: ServiceFormSchema): Promise<CmsServiceDto> {
    const slug =
      input.slug?.trim() ||
      (await this.helper.findAvailableSlug(
        this.helper.slugify(input.title),
        (s) => this.prisma.service.findUnique({ where: { slug: s } }),
        'service',
      ));

    try {
      const service = await this.prisma.service.create({
        data: { ...this.toServiceData(input), slug },
      });
      await this.helper.revalidate('services');
      return this.getService(service.id);
    } catch (error) {
      throw this.helper.toHttpException(error, {
        coverMessage: 'Le média de couverture sélectionné est invalide.',
      });
    }
  }

  async updateService(
    id: string,
    input: ServiceFormSchema,
  ): Promise<CmsServiceDto> {
    const existing = await this.prisma.service.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Service introuvable.');

    const requestedSlug = input.slug?.trim();
    if (requestedSlug && requestedSlug !== existing.slug) {
      await this.helper.assertSlugAvailable(requestedSlug, (s) =>
        this.prisma.service.findUnique({ where: { slug: s } }),
      );
    }

    try {
      const service = await this.prisma.service.update({
        where: { id },
        data: {
          ...this.toServiceData(input),
          ...(requestedSlug ? { slug: requestedSlug } : {}),
        },
      });
      await this.helper.revalidate('services');
      return this.getService(service.id);
    } catch (error) {
      throw this.helper.toHttpException(error, {
        coverMessage: 'Le média de couverture sélectionné est invalide.',
      });
    }
  }

  async deleteService(id: string): Promise<void> {
    try {
      await this.prisma.service.delete({ where: { id } });
      await this.helper.revalidate('services');
    } catch (error) {
      if (this.helper.hasPrismaCode(error, 'P2025')) {
        throw new NotFoundException('Service introuvable.');
      }
      throw this.helper.toHttpException(error);
    }
  }

  /** Champ résumé : migration des anciennes valeurs texte en document Tiptap. */
  private toServiceSummary(value: unknown): RichTextDocument | null {
    if (typeof value === 'string') return textToRichTextDoc(value);
    return value && typeof value === 'object'
      ? (value as RichTextDocument)
      : null;
  }

  private toServiceData(input: ServiceFormSchema) {
    const publishAt = input.publishAt ? new Date(input.publishAt) : null;

    return {
      title: input.title.trim(),
      tagline: input.tagline?.trim() || null,
      summary: input.summary
        ? (input.summary as Prisma.InputJsonValue)
        : Prisma.DbNull,
      body:
        input.body === undefined
          ? undefined
          : input.body
            ? (input.body as Prisma.InputJsonValue)
            : Prisma.DbNull,
      offerings: input.offerings.map((offering) => offering.trim()),
      coverId: input.coverId === undefined ? undefined : input.coverId,
      sortOrder: input.sortOrder,
      status: input.status,
      publishAt:
        input.status === 'PUBLISHED' && !publishAt ? new Date() : publishAt,
      unpublishAt: input.unpublishAt ? new Date(input.unpublishAt) : null,
    };
  }

  private toCmsService(service: ServiceRecord): CmsServiceDto {
    return cmsServiceSchema.parse({
      id: service.id,
      slug: service.slug,
      title: service.title,
      tagline: service.tagline,
      summary: this.toServiceSummary(service.summary),
      body: service.body ?? null,
      offerings: service.offerings,
      cover: this.helper.toPublicMedia(service.cover),
      coverId: service.coverId,
      sortOrder: service.sortOrder,
      status: service.status,
      publishAt: service.publishAt?.toISOString() ?? null,
      unpublishAt: service.unpublishAt?.toISOString() ?? null,
      createdAt: service.createdAt.toISOString(),
      updatedAt: service.updatedAt.toISOString(),
    });
  }

  private toPublicService(service: ServiceRecord): PublicService {
    return publicServiceSchema.parse({
      id: service.id,
      slug: service.slug,
      title: service.title,
      tagline: service.tagline,
      summary: this.toServiceSummary(service.summary),
      body: service.body ?? null,
      offerings: service.offerings,
      cover: this.helper.toPublicMedia(service.cover),
      sortOrder: service.sortOrder,
    });
  }
}
