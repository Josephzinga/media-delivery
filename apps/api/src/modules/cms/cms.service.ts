import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DEFAULT_PAGES,
  DEFAULT_PUBLIC_SETTINGS,
  cmsPageSchema,
  cmsRealisationSchema,
  cmsServiceSchema,
  mediaKindSchema,
  pageBodySchema,
  publicMediaSchema,
  publicMediaVariantsSchema,
  publicPageSchema,
  publicRealisationSchema,
  publicServiceSchema,
  publicSettingsSchema,
  type CmsPage as CmsPageDto,
  type CmsRealisation as CmsRealisationDto,
  type CmsService as CmsServiceDto,
  type PageFormSchema,
  type PublicPage,
  type PublicRealisation,
  type PublicService,
  type PublicSettings,
  type RealisationFormSchema,
  type RealisationQuickUpdateSchema,
  type ServiceFormSchema,
} from '@scom/shared';
import { Prisma } from '../../prisma/db/generated/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';

const PUBLIC_SETTINGS_KEY = 'public';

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

interface ServiceRecord {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  summary: string | null;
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
  sortOrder: number;
  status: string;
  publishAt: Date | null;
  unpublishAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  cover: MediaRecord | null;
}

interface PageRecord {
  id: string;
  slug: string;
  title: string;
  body: unknown;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class CmsService {
  private readonly logger = new Logger(CmsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async getPublicSettings(): Promise<PublicSettings> {
    const setting = await this.prisma.setting.findUnique({
      where: { key: PUBLIC_SETTINGS_KEY },
    });
    console.log('setting', setting);

    if (!setting?.isPublic) return DEFAULT_PUBLIC_SETTINGS;

    const parsed = publicSettingsSchema.safeParse(setting.value);
    return parsed.success ? parsed.data : DEFAULT_PUBLIC_SETTINGS;
  }

  async updatePublicSettings(
    settings: PublicSettings,
  ): Promise<PublicSettings> {
    const validated = publicSettingsSchema.parse(settings);

    await this.prisma.setting.upsert({
      where: { key: PUBLIC_SETTINGS_KEY },
      create: {
        key: PUBLIC_SETTINGS_KEY,
        value: validated as unknown as Prisma.InputJsonValue,
        isPublic: true,
      },
      update: {
        value: validated as unknown as Prisma.InputJsonValue,
        isPublic: true,
      },
    });

    await this.revalidate('settings');
    return validated;
  }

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
    console.log('Services: ', services);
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
      (await this.findAvailableSlug(this.slugify(input.title)));

    try {
      const service = await this.prisma.service.create({
        data: {
          ...this.toServiceData(input),
          slug,
        },
      });

      await this.revalidate('services');
      return this.getService(service.id);
    } catch (error) {
      throw this.toHttpException(error);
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
      await this.assertSlugAvailable(requestedSlug);
    }

    try {
      const service = await this.prisma.service.update({
        where: { id },
        data: {
          ...this.toServiceData(input),
          ...(requestedSlug ? { slug: requestedSlug } : {}),
        },
      });

      await this.revalidate('services');
      return this.getService(service.id);
    } catch (error) {
      throw this.toHttpException(error);
    }
  }

  async deleteService(id: string): Promise<void> {
    try {
      await this.prisma.service.delete({ where: { id } });
      await this.revalidate('services');
    } catch (error) {
      if (this.hasPrismaCode(error, 'P2025')) {
        throw new NotFoundException('Service introuvable.');
      }
      throw this.toHttpException(error);
    }
  }

  async listRealisations(
    options?:
      | {
          featured?: boolean;
          limit?: number;
        }
      | undefined,
  ): Promise<CmsRealisationDto[]> {
    const realisations = await this.prisma.realisation.findMany({
      where: {
        ...(options?.featured != undefined && {
          featured: options.featured,
        }),
      },
      include: { cover: true },
      orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
      take: options?.limit ?? 10,
    });
    return realisations.map((realisation) =>
      this.toCmsRealisation(realisation),
    );
  }

  async getRealisation(id: string): Promise<CmsRealisationDto> {
    const realisation = await this.prisma.realisation.findUnique({
      where: { id },
      include: { cover: true },
    });
    if (!realisation) throw new NotFoundException('Réalisation introuvable.');
    return this.toCmsRealisation(realisation);
  }

  async createRealisation(
    input: RealisationFormSchema,
  ): Promise<CmsRealisationDto> {
    const slug =
      input.slug?.trim() ||
      (await this.findAvailableRealisationSlug(this.slugify(input.title)));

    try {
      const realisation = await this.prisma.realisation.create({
        data: {
          ...this.toRealisationData(input),
          slug,
        },
      });
      await this.revalidate('realisations');
      return this.getRealisation(realisation.id);
    } catch (error) {
      throw this.toHttpException(error);
    }
  }

  async updateRealisation(
    id: string,
    input: RealisationFormSchema,
  ): Promise<CmsRealisationDto> {
    const existing = await this.prisma.realisation.findUnique({
      where: { id },
    });
    if (!existing) throw new NotFoundException('Réalisation introuvable.');

    const requestedSlug = input.slug?.trim();
    if (requestedSlug && requestedSlug !== existing.slug) {
      await this.assertRealisationSlugAvailable(requestedSlug);
    }

    try {
      await this.prisma.realisation.update({
        where: { id },
        data: {
          ...this.toRealisationData(input),
          ...(requestedSlug ? { slug: requestedSlug } : {}),
        },
      });
      await this.revalidate('realisations');
      return this.getRealisation(id);
    } catch (error) {
      throw this.toHttpException(error);
    }
  }

  async quickUpdateRealisation(
    id: string,
    input: RealisationQuickUpdateSchema,
  ): Promise<CmsRealisationDto> {
    const existing = await this.prisma.realisation.findUnique({
      where: { id },
    });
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
      await this.revalidate('realisations');
      return this.getRealisation(id);
    } catch (error) {
      throw this.toHttpException(error);
    }
  }

  async deleteRealisation(id: string): Promise<void> {
    try {
      await this.prisma.realisation.delete({ where: { id } });
      await this.revalidate('realisations');
    } catch (error) {
      if (this.hasPrismaCode(error, 'P2025')) {
        throw new NotFoundException('Réalisation introuvable.');
      }
      throw this.toHttpException(error);
    }
  }

  async listPages(): Promise<CmsPageDto[]> {
    const pages = await this.prisma.page.findMany({
      orderBy: [{ createdAt: 'desc' }, { title: 'asc' }],
    });
    return pages.map((page) => this.toCmsPage(page));
  }

  async getPage(id: string): Promise<CmsPageDto> {
    const page = await this.prisma.page.findUnique({ where: { id } });
    if (!page) throw new NotFoundException('Page introuvable.');
    return this.toCmsPage(page);
  }

  async createPage(input: PageFormSchema): Promise<CmsPageDto> {
    const slug =
      input.slug?.trim() ||
      (await this.findAvailablePageSlug(this.slugify(input.title)));

    try {
      const page = await this.prisma.page.create({
        data: { ...this.toPageData(input), slug },
      });
      await this.revalidate('pages');
      return this.getPage(page.id);
    } catch (error) {
      throw this.toHttpException(error);
    }
  }

  async updatePage(id: string, input: PageFormSchema): Promise<CmsPageDto> {
    const existing = await this.prisma.page.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Page introuvable.');

    const requestedSlug = input.slug?.trim();
    if (requestedSlug && requestedSlug !== existing.slug) {
      await this.assertPageSlugAvailable(requestedSlug);
    }

    try {
      await this.prisma.page.update({
        where: { id },
        data: {
          ...this.toPageData(input),
          ...(requestedSlug ? { slug: requestedSlug } : {}),
        },
      });
      await this.revalidate('pages');
      return this.getPage(id);
    } catch (error) {
      throw this.toHttpException(error);
    }
  }

  async deletePage(id: string): Promise<void> {
    try {
      await this.prisma.page.delete({ where: { id } });
      await this.revalidate('pages');
    } catch (error) {
      if (this.hasPrismaCode(error, 'P2025')) {
        throw new NotFoundException('Page introuvable.');
      }
      throw this.toHttpException(error);
    }
  }

  async listPublicPages(): Promise<PublicPage[]> {
    const pages = await this.prisma.page.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { title: 'asc' },
    });
    const published = pages.map((page) => this.toPublicPage(page));
    const slugs = new Set(published.map((page) => page.slug));

    return [
      ...published,
      ...DEFAULT_PAGES.filter((page) => !slugs.has(page.slug)),
    ];
  }

  async getPublicPage(slug: string): Promise<PublicPage | null> {
    const page = await this.prisma.page.findFirst({
      where: { slug, status: 'PUBLISHED' },
    });
    if (page) return this.toPublicPage(page);

    return DEFAULT_PAGES.find((item) => item.slug === slug) ?? null;
  }

  private toPageData(input: PageFormSchema) {
    return {
      title: input.title.trim(),
      body: input.body as unknown as Prisma.InputJsonValue,
      status: input.status,
    };
  }

  private toCmsPage(page: PageRecord): CmsPageDto {
    return cmsPageSchema.parse({
      id: page.id,
      slug: page.slug,
      title: page.title,
      body: this.toPageBody(page),
      status: page.status,
      createdAt: page.createdAt.toISOString(),
      updatedAt: page.updatedAt.toISOString(),
    });
  }

  private toPublicPage(page: PageRecord): PublicPage {
    return publicPageSchema.parse({
      slug: page.slug,
      title: page.title,
      body: this.toPageBody(page),
    });
  }

  private toPageBody(page: PageRecord) {
    const parsed = pageBodySchema.safeParse(page.body);
    if (parsed.success) return parsed.data;
    return {
      eyebrow: null,
      title: page.title,
      description: null,
      note: null,
      items: [],
    };
  }

  private async findAvailablePageSlug(base: string): Promise<string> {
    const normalizedBase = base || 'page';
    let candidate = normalizedBase;
    let suffix = 2;
    while (await this.prisma.page.findUnique({ where: { slug: candidate } })) {
      candidate = `${normalizedBase}-${suffix}`;
      suffix += 1;
    }
    return candidate;
  }

  private async assertPageSlugAvailable(slug: string): Promise<void> {
    const existing = await this.prisma.page.findUnique({ where: { slug } });
    if (existing) throw new ConflictException('Ce slug est déjà utilisé.');
  }

  private toServiceData(input: ServiceFormSchema) {
    const publishAt = input.publishAt ? new Date(input.publishAt) : null;

    return {
      title: input.title.trim(),
      tagline: input.tagline?.trim() || null,
      summary: input.summary?.trim() || null,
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

  private toPublicService(service: ServiceRecord): PublicService {
    return publicServiceSchema.parse({
      id: service.id,
      slug: service.slug,
      title: service.title,
      tagline: service.tagline,
      summary: service.summary,
      body: service.body ?? null,
      offerings: service.offerings,
      cover: this.toPublicMedia(service.cover),
      sortOrder: service.sortOrder,
    });
  }

  private toCmsService(service: ServiceRecord): CmsServiceDto {
    return cmsServiceSchema.parse({
      id: service.id,
      slug: service.slug,
      title: service.title,
      tagline: service.tagline,
      summary: service.summary,
      body: service.body ?? null,
      offerings: service.offerings,
      cover: this.toPublicMedia(service.cover),
      coverId: service.coverId,
      sortOrder: service.sortOrder,
      status: service.status,
      publishAt: service.publishAt?.toISOString() ?? null,
      unpublishAt: service.unpublishAt?.toISOString() ?? null,
      createdAt: service.createdAt.toISOString(),
      updatedAt: service.updatedAt.toISOString(),
    });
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

  private toCmsRealisation(realisation: RealisationRecord): CmsRealisationDto {
    return cmsRealisationSchema.parse({
      id: realisation.id,
      slug: realisation.slug,
      title: realisation.title,
      clientName: realisation.clientName,
      serviceId: realisation.serviceId,
      completedOn: realisation.completedOn?.toISOString() ?? null,
      summary: realisation.summary,
      body: realisation.body ?? null,
      cover: this.toPublicMedia(realisation.cover),
      coverId: realisation.coverId,
      videoUrl: realisation.videoUrl,
      featured: realisation.featured,
      sortOrder: realisation.sortOrder,
      status: realisation.status,
      publishAt: realisation.publishAt?.toISOString() ?? null,
      unpublishAt: realisation.unpublishAt?.toISOString() ?? null,
      createdAt: realisation.createdAt.toISOString(),
      updatedAt: realisation.updatedAt.toISOString(),
    });
  }

  private async findAvailableRealisationSlug(base: string): Promise<string> {
    const normalizedBase = base || 'realisation';
    let candidate = normalizedBase;
    let suffix = 2;

    while (
      await this.prisma.realisation.findUnique({ where: { slug: candidate } })
    ) {
      candidate = `${normalizedBase}-${suffix}`;
      suffix += 1;
    }

    return candidate;
  }

  private async assertRealisationSlugAvailable(slug: string): Promise<void> {
    const existing = await this.prisma.realisation.findUnique({
      where: { slug },
    });
    if (existing) throw new ConflictException('Ce slug est déjà utilisé.');
  }

  private toPublicMedia(media: MediaRecord | null) {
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

  private toPublicMediaUrl(key: string): string {
    if (/^https?:\/\//i.test(key) || key.startsWith('/')) return key;

    const baseUrl = this.configService
      .getOrThrow<string>('MEDIA_PUBLIC_URL')
      .replace(/\/$/, '');
    return `${baseUrl}/${key.replace(/^\/+/, '')}`;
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
    const normalizedBase = base || 'service';
    let candidate = normalizedBase;
    let suffix = 2;

    while (
      await this.prisma.service.findUnique({ where: { slug: candidate } })
    ) {
      candidate = `${normalizedBase}-${suffix}`;
      suffix += 1;
    }

    return candidate;
  }

  private async assertSlugAvailable(slug: string): Promise<void> {
    const existing = await this.prisma.service.findUnique({ where: { slug } });
    if (existing) throw new ConflictException('Ce slug est déjà utilisé.');
  }

  private toHttpException(error: unknown): Error {
    if (
      error instanceof BadRequestException ||
      error instanceof ConflictException
    ) {
      return error;
    }

    if (this.hasPrismaCode(error, 'P2002')) {
      return new ConflictException('Ce slug est déjà utilisé.');
    }

    if (this.hasPrismaCode(error, 'P2003')) {
      return new BadRequestException(
        'Le média de couverture sélectionné est invalide.',
      );
    }

    return error instanceof Error
      ? error
      : new Error('Échec de l’opération CMS.');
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
