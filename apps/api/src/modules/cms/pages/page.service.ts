import { Injectable, NotFoundException } from '@nestjs/common';
import {
  cmsPageSchema,
  DEFAULT_PAGES,
  pageBodySchema,
  pageFallbackMedia,
  publicPageSchema,
  textToPageDoc,
  type CmsPage as CmsPageDto,
  type PageFormSchema,
  type PublicPage,
} from '@scom/shared';
import { Prisma } from '../../../prisma/db/generated/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { CmsHelper } from '../helpers/cms-helper.js';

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
export class PageService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly helper: CmsHelper,
  ) {}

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
      (await this.helper.findAvailableSlug(
        this.helper.slugify(input.title),
        (s) => this.prisma.page.findUnique({ where: { slug: s } }),
        'page',
      ));

    try {
      const page = await this.prisma.page.create({
        data: { ...this.toPageData(input), slug },
      });
      await this.helper.revalidate('pages');
      return this.getPage(page.id);
    } catch (error) {
      throw this.helper.toHttpException(error);
    }
  }

  async updatePage(id: string, input: PageFormSchema): Promise<CmsPageDto> {
    const existing = await this.prisma.page.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Page introuvable.');

    const requestedSlug = input.slug?.trim();
    if (requestedSlug && requestedSlug !== existing.slug) {
      await this.helper.assertSlugAvailable(requestedSlug, (s) =>
        this.prisma.page.findUnique({ where: { slug: s } }),
      );
    }

    try {
      await this.prisma.page.update({
        where: { id },
        data: {
          ...this.toPageData(input),
          ...(requestedSlug ? { slug: requestedSlug } : {}),
        },
      });
      await this.helper.revalidate('pages');
      return this.getPage(id);
    } catch (error) {
      throw this.helper.toHttpException(error);
    }
  }

  async deletePage(id: string): Promise<void> {
    try {
      await this.prisma.page.delete({ where: { id } });
      await this.helper.revalidate('pages');
    } catch (error) {
      if (this.helper.hasPrismaCode(error, 'P2025')) {
        throw new NotFoundException('Page introuvable.');
      }
      throw this.helper.toHttpException(error);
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

  /** Page d'édition par slug : renvoie le contenu de départ si elle n'est pas en base. */
  async getPageBySlug(slug: string): Promise<CmsPageDto | null> {
    const page = await this.prisma.page.findUnique({ where: { slug } });
    if (page) return this.toCmsPage(page);

    const fallback = DEFAULT_PAGES.find((item) => item.slug === slug);
    if (!fallback) return null;

    const now = new Date().toISOString();
    return cmsPageSchema.parse({
      id: '',
      slug: fallback.slug,
      title: fallback.title,
      body: fallback.body,
      status: 'DRAFT',
      createdAt: now,
      updatedAt: now,
    });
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

  /** Normalise les anciens éléments (description texte / image en URL). */
  private toPageBody(page: PageRecord) {
    const raw = (page.body ?? {}) as Record<string, unknown>;
    const normalized = {
      ...raw,
      items: Array.isArray(raw.items)
        ? raw.items.map((entry) => {
            const item = (entry ?? {}) as Record<string, unknown>;
            return {
              ...item,
              description:
                typeof item.description === 'string'
                  ? textToPageDoc(item.description)
                  : (item.description ?? null),
              image:
                typeof item.image === 'string'
                  ? pageFallbackMedia(item.image)
                  : (item.image ?? null),
              document: item.document ?? null,
              youtubeLink: item.youtubeLink ?? null,
            };
          })
        : [],
    };
    const parsed = pageBodySchema.safeParse(normalized);
    if (parsed.success) return parsed.data;
    return {
      eyebrow: null,
      title: page.title,
      description: null,
      note: null,
      items: [],
    };
  }
}
