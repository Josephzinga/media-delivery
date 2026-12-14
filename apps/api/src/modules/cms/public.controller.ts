import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Query,
  UseInterceptors,
} from '@nestjs/common';
import {
  pageSlugParamSchema,
  slugSchema,
  type PublicPage,
  type PublicService,
  type PublicSettings,
} from '@scom/shared';
import { CmsService } from './cms.service.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import z from 'zod';

@Controller('public')
export class PublicController {
  constructor(private readonly cmsService: CmsService) {}

  @Get('settings')
  getSettings(): Promise<PublicSettings> {
    return this.cmsService.getPublicSettings();
  }

  @Get('services')
  async listServices(
    @Query('features') feature: string,
  ): Promise<PublicService[]> {
    return this.cmsService.listPublicServices();
  }

  @Get('realisations')
  async listRealisations(
    @Query(
      new ZodValidationPipe(
        z.object({
          featured: z.string().nullish(),
          limit: z.coerce.number().nullish(),
        }),
      ),
    )
    query: {
      featured?: string;
      limit?: number;
    },
  ) {
    let featured: boolean | undefined;
    if (query.featured) {
      featured = query.featured === 'true';
    }
    return this.cmsService.listRealisations({ featured, limit: query.limit });
  }

  @Get('services/:slug')
  async getService(
    @Param('slug', { schema: slugSchema }) slug: string,
  ): Promise<PublicService> {
    const service = await this.cmsService.getPublicService(slug);
    if (!service) throw new NotFoundException('Service introuvable.');
    return service;
  }

  @Get('pages')
  listPages(): Promise<PublicPage[]> {
    return this.cmsService.listPublicPages();
  }

  @Get('pages/:slug')
  async getPage(
    @Param({ schema: pageSlugParamSchema }) params: { slug: string },
  ): Promise<PublicPage> {
    const page = await this.cmsService.getPublicPage(params.slug);
    if (!page) throw new NotFoundException('Page introuvable.');
    return page;
  }
}
