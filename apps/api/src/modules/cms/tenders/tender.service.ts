import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  cmsTenderSchema,
  publicTenderSchema,
  type CmsTender,
  type PublicTender,
  type PublicTendersQuery,
  type TenderFormSchema,
} from '@scom/shared';
import { Prisma } from '../../../prisma/db/generated/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { CmsHelper, type MediaRecord } from '../helpers/cms-helper.js';

interface TenderAttachmentRecord {
  mediaId: string;
  label: string | null;
  media: MediaRecord;
}

interface TenderRecord {
  id: string;
  slug: string;
  title: string;
  type: string;
  issuer: string;
  reference: string | null;
  description: unknown;
  conditions: unknown;
  deadline: Date | null;
  status: string;
  publishAt: Date | null;
  unpublishAt: Date | null;
  externalUrl: string | null;
  contactName: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  viewCount: number;
  clickCount: number;
  attachments: TenderAttachmentRecord[];
  createdAt: Date;
  updatedAt: Date;
}

const attachmentsInclude = {
  attachments: {
    include: { media: true },
    orderBy: { mediaId: 'asc' as const },
  },
};

const VISIBLE_STATUSES = ['OPEN', 'CLOSED'] as const;

@Injectable()
export class TenderService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly helper: CmsHelper,
  ) {}

  async listTenders(): Promise<CmsTender[]> {
    const tenders = await this.prisma.tender.findMany({
      include: attachmentsInclude,
      orderBy: [{ createdAt: 'desc' }, { title: 'asc' }],
    });

    return tenders.map((tender) => this.toCmsTender(tender));
  }

  async getTender(id: string): Promise<CmsTender> {
    const tender = await this.prisma.tender.findUnique({
      where: { id },
      include: attachmentsInclude,
    });
    if (!tender) throw new NotFoundException('Appel d’offres introuvable.');

    return this.toCmsTender(tender);
  }

  async createTender(input: TenderFormSchema): Promise<CmsTender> {
    const slug =
      input.slug?.trim() ||
      (await this.helper.findAvailableSlug(
        this.helper.slugify(input.title),
        (s) => this.prisma.tender.findUnique({ where: { slug: s } }),
        'appel-doffres',
      ));
    await this.assertMediaIdsExist(input.attachments);

    try {
      const tender = await this.prisma.tender.create({
        data: {
          ...this.toTenderData(input),
          slug,
          attachments: {
            create: input.attachments.map((attachment) => ({
              mediaId: attachment.mediaId,
              label: attachment.label,
            })),
          },
        },
      });

      await this.helper.revalidate('tenders');
      return this.getTender(tender.id);
    } catch (error) {
      throw this.helper.toHttpException(error, {
        coverMessage: 'Un des médias joints est invalide.',
      });
    }
  }

  async updateTender(id: string, input: TenderFormSchema): Promise<CmsTender> {
    const existing = await this.prisma.tender.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Appel d’offres introuvable.');

    const requestedSlug = input.slug?.trim();
    if (requestedSlug && requestedSlug !== existing.slug) {
      await this.helper.assertSlugAvailable(requestedSlug, (s) =>
        this.prisma.tender.findUnique({ where: { slug: s } }),
      );
    }
    await this.assertMediaIdsExist(input.attachments);

    try {
      await this.prisma.$transaction(async (tx) => {
        await tx.tenderAttachment.deleteMany({ where: { tenderId: id } });
        await tx.tender.update({
          where: { id },
          data: {
            ...this.toTenderData(input),
            ...(requestedSlug ? { slug: requestedSlug } : {}),
            attachments: {
              create: input.attachments.map((attachment) => ({
                mediaId: attachment.mediaId,
                label: attachment.label,
              })),
            },
          },
        });
      });

      await this.helper.revalidate('tenders');
      return this.getTender(id);
    } catch (error) {
      throw this.helper.toHttpException(error, {
        coverMessage: 'Un des médias joints est invalide.',
      });
    }
  }

  async deleteTender(id: string): Promise<void> {
    try {
      await this.prisma.tender.delete({ where: { id } });
      await this.helper.revalidate('tenders');
    } catch (error) {
      if (this.helper.hasPrismaCode(error, 'P2025')) {
        throw new NotFoundException('Appel d’offres introuvable.');
      }
      throw this.helper.toHttpException(error, {
        coverMessage: 'Un des médias joints est invalide.',
      });
    }
  }

  async listPublicTenders(
    options?: PublicTendersQuery,
  ): Promise<PublicTender[]> {
    const now = new Date();
    const where: Prisma.TenderWhereInput = {
      status: options?.open === 'true' ? 'OPEN' : { in: [...VISIBLE_STATUSES] },
      AND: [
        { OR: [{ publishAt: null }, { publishAt: { lte: now } }] },
        { OR: [{ unpublishAt: null }, { unpublishAt: { gt: now } }] },
        ...(options?.open === 'true'
          ? [{ OR: [{ deadline: null }, { deadline: { gt: now } }] }]
          : []),
      ],
    };

    const tenders = await this.prisma.tender.findMany({
      where,
      include: attachmentsInclude,
      orderBy: [{ deadline: 'asc' }, { createdAt: 'desc' }],
      ...(options?.limit ? { take: options.limit } : {}),
    });
    console.log('Public Tenders :', tenders[0].attachments);
    return tenders.map((tender) => this.toPublicTender(tender, now));
  }

  async getPublicTenderBySlug(slug: string): Promise<PublicTender | null> {
    const now = new Date();
    const tender = await this.prisma.tender.findFirst({
      where: {
        slug,
        status: { in: [...VISIBLE_STATUSES] },
        AND: [
          { OR: [{ publishAt: null }, { publishAt: { lte: now } }] },
          { OR: [{ unpublishAt: null }, { unpublishAt: { gt: now } }] },
        ],
      },
      include: attachmentsInclude,
    });
    if (!tender) return null;

    const updated = await this.prisma.tender.update({
      where: { id: tender.id },
      data: { viewCount: { increment: 1 } },
      include: attachmentsInclude,
    });

    return this.toPublicTender(updated, now);
  }

  async registerClick(slug: string): Promise<void> {
    const result = await this.prisma.tender.updateMany({
      where: {
        slug,
        status: { in: [...VISIBLE_STATUSES] },
      },
      data: { clickCount: { increment: 1 } },
    });
    if (result.count === 0) {
      throw new NotFoundException('Appel d’offres introuvable.');
    }
  }

  private toTenderData(input: TenderFormSchema) {
    const publishAt = input.publishAt ? new Date(input.publishAt) : null;

    return {
      title: input.title.trim(),
      type: input.type,
      issuer: input.issuer.trim(),
      reference: input.reference?.trim() || null,
      description: this.toJsonValue(input.description),
      conditions: this.toJsonValue(input.conditions),
      deadline: input.deadline ? new Date(input.deadline) : null,
      status: input.status,
      publishAt: input.status === 'OPEN' && !publishAt ? new Date() : publishAt,
      unpublishAt: input.unpublishAt ? new Date(input.unpublishAt) : null,
      externalUrl: input.externalUrl?.trim() || null,
      contactName: input.contactName?.trim() || null,
      contactEmail: input.contactEmail?.trim() || null,
      contactPhone: input.contactPhone?.trim() || null,
      viewCount: input.viewCount,
      clickCount: input.clickCount,
    };
  }

  private toJsonValue(
    value: unknown,
  ): Prisma.InputJsonValue | typeof Prisma.DbNull {
    if (value === undefined || value === null) return Prisma.DbNull;
    return value as Prisma.InputJsonValue;
  }

  private toCmsTender(tender: TenderRecord): CmsTender {
    return cmsTenderSchema.parse({
      id: tender.id,
      slug: tender.slug,
      title: tender.title,
      type: tender.type,
      issuer: tender.issuer,
      reference: tender.reference,
      description: tender.description ?? null,
      conditions: tender.conditions ?? null,
      deadline: tender.deadline?.toISOString() ?? null,
      status: tender.status,
      publishAt: tender.publishAt?.toISOString() ?? null,
      unpublishAt: tender.unpublishAt?.toISOString() ?? null,
      externalUrl: tender.externalUrl,
      contactName: tender.contactName,
      contactEmail: tender.contactEmail,
      contactPhone: tender.contactPhone,
      viewCount: tender.viewCount,
      clickCount: tender.clickCount,
      attachments: tender.attachments.map((attachment) => ({
        mediaId: attachment.mediaId,
        label: attachment.label,
        media: this.helper.toPublicMedia(attachment.media),
      })),
      createdAt: tender.createdAt.toISOString(),
      updatedAt: tender.updatedAt.toISOString(),
    });
  }

  private toPublicTender(tender: TenderRecord, now: Date): PublicTender {
    return publicTenderSchema.parse({
      id: tender.id,
      slug: tender.slug,
      title: tender.title,
      type: tender.type,
      issuer: tender.issuer,
      reference: tender.reference,
      description: tender.description ?? null,
      conditions: tender.conditions ?? null,
      deadline: tender.deadline?.toISOString() ?? null,
      isOpen:
        tender.status === 'OPEN' && (!tender.deadline || tender.deadline > now),
      externalUrl: tender.externalUrl,
      contactName: tender.contactName,
      contactEmail: tender.contactEmail,
      contactPhone: tender.contactPhone,
      attachments: tender.attachments.map((attachment) => ({
        label: attachment?.label,
        media: this.helper.toPublicMedia(attachment?.media),
        mediaId: attachment.mediaId,
      })),
      publishedAt: tender.publishAt?.toISOString() ?? null,
    });
  }

  /** Vérifie que tous les médias joints existent avant écriture. */
  private async assertMediaIdsExist(
    attachments: { mediaId: string }[],
  ): Promise<void> {
    const ids = [...new Set(attachments.map((item) => item.mediaId))];
    if (ids.length === 0) return;

    const count = await this.prisma.media.count({ where: { id: { in: ids } } });
    if (count !== ids.length) {
      throw new BadRequestException('Un des médias joints est introuvable.');
    }
  }
}
