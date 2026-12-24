import { Injectable, NotFoundException } from '@nestjs/common';
import {
  cmsRealisationSchema,
  type CmsRealisation as CmsRealisationDto,
  type RealisationFormSchema,
  type RealisationQuickUpdateSchema,
} from '@scom/shared';
import { Prisma } from '../../../prisma/db/generated/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import {
  CmsHelper,
  type MediaRecord,
} from '../helpers/cms-helper.js';

export interface RealisationListOptions {
  featured?: boolean;
  limit?: number;
  service?: string;
}

interface RealisationRecord {
  id: string;
  slug: string;
  title: string;
  clientName: string | null;
  serviceId: string | null;
  completedOn: Date | null;
  summary: string | null;
  body: unknown;
  coverId: string | null;
  videoUrl: string | null;
  featured: boolean;
  sortOrder: number | null;
  status: string;
  publishAt: Date | null;
  unpublishAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  cover: MediaRecord | null;
  service: { slug: string; title: string } | null;
  gallery: { media: MediaRecord; sortOrder: number | null }[];
}

const realisationInclude = {
  cover: true,
  service: true,
  gallery: { include: { media: true }, orderBy: { sortOrder: 'asc' as const } },
};

@Injectable()
export class RealisationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly helper: CmsHelper,
  ) {}

  async listPublicRealisations(
    options?: RealisationListOptions,
  ): Promise<CmsRealisationDto[]> {
    const now = new Date();
    const realisations = await this.prisma.realisation.findMany({
      where: {
        status: 'PUBLISHED',
        AND: [
          { OR: [{ publishAt: null }, { publishAt: { lte: now } }] },
          { OR: [{ unpublishAt: null }, { unpublishAt: { gt: now } }] },
        ],
        ...(options?.featured != undefined && { featured: options.featured }),
        ...(options?.service && { service: { slug: options.service } }),
      },
      include: realisationInclude,
      orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
      take: options?.limit ?? 20,
    });
    return realisations.map((item) => this.toCmsRealisation(item));
  }

  async getPublicRealisationBySlug(
    slug: string,
  ): Promise<CmsRealisationDto | null> {
    const now = new Date();
    const realisation = await this.prisma.realisation.findFirst({
      where: {
        slug,
        status: 'PUBLISHED',
        AND: [
          { OR: [{ publishAt: null }, { publishAt: { lte: now } }] },
          { OR: [{ unpublishAt: null }, { unpublishAt: { gt: now } }] },
        ],
      },
      include: realisationInclude,
    });
    return realisation ? this.toCmsRealisation(realisation) : null;
  }

  async listRealisations(
    options?: { featured?: boolean; limit?: number },
  ): Promise<CmsRealisationDto[]> {
    const realisations = await this.prisma.realisation.findMany({
      where: {
        ...(options?.featured != undefined && {
          featured: options.featured,
        }),
      },
      include: realisationInclude,
      orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
      take: options?.limit ?? 10,
    });
    return realisations.map((item) => this.toCmsRealisation(item));
  }

  async getRealisation(id: string): Promise<CmsRealisationDto> {
    const realisation = await this.prisma.realisation.findUnique({
      where: { id },
      include: realisationInclude,
    });
    if (!realisation) throw new NotFoundException('Réalisation introuvable.');
    return this.toCmsRealisation(realisation);
  }

  async createRealisation(
    input: RealisationFormSchema,
  ): Promise<CmsRealisationDto> {
    const slug =
      input.slug?.trim() ||
      (await this.helper.findAvailableSlug(
        this.helper.slugify(input.title),
        (s) => this.prisma.realisation.findUnique({ where: { slug: s } }),
        'realisation',
      ));

    try {
      const realisation = await this.prisma.realisation.create({
        data: { ...this.toRealisationData(input), slug },
      });
      await this.helper.revalidate('realisations');
      return this.getRealisation(realisation.id);
    } catch (error) {
      throw this.helper.toHttpException(error, {
        coverMessage: 'Le média de couverture sélectionné est invalide.',
      });
    }
  }

  async updateRealisation(
    id: string,
    input: RealisationFormSchema,
  ): Promise<CmsRealisationDto> {
    const existing = await this.prisma.realisation.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Réalisation introuvable.');

    const requestedSlug = input.slug?.trim();
    if (requestedSlug && requestedSlug !== existing.slug) {
      await this.helper.assertSlugAvailable(requestedSlug, (s) =>
        this.prisma.realisation.findUnique({ where: { slug: s } }),
      );
    }

    try {
      await this.prisma.realisation.update({
        where: { id },
        data: {
          ...this.toRealisationData(input),
          ...(requestedSlug ? { slug: requestedSlug } : {}),
        },
      });
      await this.helper.revalidate('realisations');
      return this.getRealisation(id);
    } catch (error) {
      throw this.helper.toHttpException(error, {
        coverMessage: 'Le média de couverture sélectionné est invalide.',
      });
    }
  }

  async quickUpdateRealisation(
    id: string,
    input: RealisationQuickUpdateSchema,
  ): Promise<CmsRealisationDto> {
    const existing = await this.prisma.realisation.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Réalisation introuvable.');

    const data: Prisma.RealisationUpdateInput = {};
    if (input.status !== undefined) {
      data.status = input.status;
      if (input.status === 'PUBLISHED' && !existing.publishAt) {
        data.publishAt = new Date();
      }
    }
    if (input.sortOrder !== undefined) data.sortOrder = input.sortOrder;

    try {
      await this.prisma.realisation.update({ where: { id }, data });
      await this.helper.revalidate('realisations');
      return this.getRealisation(id);
    } catch (error) {
      throw this.helper.toHttpException(error);
    }
  }

  async deleteRealisation(id: string): Promise<void> {
    try {
      await this.prisma.realisation.delete({ where: { id } });
      await this.helper.revalidate('realisations');
    } catch (error) {
      if (this.helper.hasPrismaCode(error, 'P2025')) {
        throw new NotFoundException('Réalisation introuvable.');
      }
      throw this.helper.toHttpException(error);
    }
  }

  private toRealisationData(input: RealisationFormSchema) {
    const publishAt = input.publishAt ? new Date(input.publishAt) : null;
    const completedOn = input.completedOn ? new Date(input.completedOn) : null;
    const videoUrl = input.videoUrl?.trim() || null;

    return {
      title: input.title.trim(),
      clientName: input.clientName?.trim() || null,
      serviceId: input.serviceId === undefined ? undefined : input.serviceId,
      completedOn,
      summary: input.summary?.trim() || null,
      body:
        input.body === undefined
          ? undefined
          : input.body
            ? (input.body as Prisma.InputJsonValue)
            : Prisma.DbNull,
      coverId: input.coverId === undefined ? undefined : input.coverId,
      videoUrl,
      featured: input.featured,
      sortOrder: input.sortOrder,
      status: input.status,
      publishAt:
        input.status === 'PUBLISHED' && !publishAt ? new Date() : publishAt,
      unpublishAt: input.unpublishAt ? new Date(input.unpublishAt) : null,
    };
  }

  private toCmsRealisation(
    realisation: RealisationRecord,
  ): CmsRealisationDto {
    return cmsRealisationSchema.parse({
      id: realisation.id,
      slug: realisation.slug,
      title: realisation.title,
      clientName: realisation.clientName,
      serviceId: realisation.serviceId,
      serviceSlug: realisation.service?.slug ?? null,
      serviceTitle: realisation.service?.title ?? null,
      completedOn: realisation.completedOn?.toISOString() ?? null,
      summary: realisation.summary,
      body: realisation.body ?? null,
      cover: this.helper.toPublicMedia(realisation.cover),
      gallery: (realisation.gallery ?? [])
        .map((item) => this.helper.toPublicMedia(item.media))
        .filter((media): media is NonNullable<typeof media> => media !== null),
      coverId: realisation.coverId,
      videoUrl: realisation.videoUrl,
      featured: realisation.featured,
      sortOrder: realisation.sortOrder ?? 0,
      status: realisation.status,
      publishAt: realisation.publishAt?.toISOString() ?? null,
      unpublishAt: realisation.unpublishAt?.toISOString() ?? null,
      createdAt: realisation.createdAt.toISOString(),
      updatedAt: realisation.updatedAt.toISOString(),
    });
  }
}
