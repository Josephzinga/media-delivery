import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { pageSlugParamSchema, type PublicPage } from '@scom/shared';
import { Public } from '../../../common/decorators/public.decorator.js';
import { PageService } from './page.service.js';

@Controller('public')
export class PagePublicController {
  constructor(private readonly pageService: PageService) {}

  @Public()
  @Get('pages')
  listPages(): Promise<PublicPage[]> {
    return this.pageService.listPublicPages();
  }

  @Public()
  @Get('pages/:slug')
  async getPage(
    @Param({ schema: pageSlugParamSchema }) params: { slug: string },
  ): Promise<PublicPage> {
    const page = await this.pageService.getPublicPage(params.slug);
    if (!page) throw new NotFoundException('Page introuvable.');
    return page;
  }
}
