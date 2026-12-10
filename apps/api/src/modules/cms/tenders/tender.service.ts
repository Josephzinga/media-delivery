import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  cmsTenderSchema,
  publicMediaVariantsSchema,
  publicTenderSchema,
  type CmsTender,
  type PublicTender,
  type PublicTendersQuery,
  type TenderFormSchema,
} from '@scom/shared';
import { Prisma } from '../../../prisma/db/generated/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';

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
  private readonly logger = new Logger(TenderService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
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
      (await this.findAvailableSlug(this.slugify(input.title)));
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

      await this.revalidate('tenders');
      return this.getTender(tender.id);
    } catch (error) {
      throw this.toHttpException(error);
    }
  }

  async updateTender(id: string, input: TenderFormSchema): Promise<CmsTender> {
    const existing = await this.prisma.tender.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Appel d’offres introuvable.');

    const requestedSlug = input.slug?.trim();
    if (requestedSlug && requestedSlug !== existing.slug) {
      await this.assertSlugAvailable(requestedSlug);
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

      await this.revalidate('tenders');
      return this.getTender(id);
    } catch (error) {
      throw this.toHttpException(error);
    }
  }

  async deleteTender(id: string): Promise<void> {
    try {
      await this.prisma.tender.delete({ where: { id } });
      await this.revalidate('tenders');
    } catch (error) {
      if (this.hasPrismaCode(error, 'P2025')) {
        throw new NotFoundException('Appel d’offres introuvable.');
      }
      throw this.toHttpException(error);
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
        media: this.toPublicMedia(attachment.media),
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
        media: this.toPublicMedia(attachment?.media),
        mediaId: attachment.mediaId,
      })),
      publishedAt: tender.publishAt?.toISOString() ?? null,
    });
  }

  private toPublicMedia(media: MediaRecord) {
    const variants = publicMediaVariantsSchema.safeParse(media.variants);

    return {
      id: media.id,
      url: this.toPublicMediaUrl(media.key),
      kind: this.parseMediaKind(media.kind),
      mime: media.mime,
      width: media.width,
      height: media.height,
      alt: media.alt,
      variants: variants.success ? variants.data : null,
    };
  }

  private parseMediaKind(kind: string) {
    if (kind === 'IMAGE' || kind === 'VIDEO' || kind === 'DOCUMENT')
      return kind;
    throw new BadRequestException('Le type de média joint est invalide.');
  }

  private toPublicMediaUrl(key: string): string {
    if (/^https?:\/\//i.test(key) || key.startsWith('/')) return key;

    const baseUrl = this.configService
      .getOrThrow<string>('MEDIA_PUBLIC_URL')
      .replace(/\/$/, '');
    return `${baseUrl}/${key.replace(/^\/+/, '')}`;
  }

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

  private slugify(value: string): string {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 160);
  }

  private async findAvailableSlug(base: string): Promise<string> {
    const normalizedBase = base || 'appel-doffres';
    let candidate = normalizedBase;
    let suffix = 2;

    while (
      await this.prisma.tender.findUnique({ where: { slug: candidate } })
    ) {
      candidate = `${normalizedBase}-${suffix}`;
      suffix += 1;
    }

    return candidate;
  }

  private async assertSlugAvailable(slug: string): Promise<void> {
    const existing = await this.prisma.tender.findUnique({ where: { slug } });
    if (existing) throw new ConflictException('Ce slug est déjà utilisé.');
  }

  private toHttpException(error: unknown): Error {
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
      return new BadRequestException('Un des médias joints est invalide.');
    }

    return error instanceof Error
      ? error
      : new Error('Échec de l’opération sur l’appel d’offres.');
  }

  private hasPrismaCode(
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

  private async revalidate(tag: string): Promise<void> {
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
}
