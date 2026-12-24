import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  pageFormSchema,
  pageIdParamSchema,
  pageSlugParamSchema,
  type CmsPage as CmsPageDto,
  type PageFormSchema as PageFormDto,
} from '@scom/shared';
import { SessionAuthGuard } from '../../auth/guards/session-auth.guard.js';
import { PageService } from './page.service.js';

@Controller('cms/pages')
@UseGuards(SessionAuthGuard)
export class PageController {
  constructor(private readonly pageService: PageService) {}

  @Get()
  listPages(): Promise<CmsPageDto[]> {
    return this.pageService.listPages();
  }

  @Get('slug/:slug')
  async getPageBySlug(
    @Param({ schema: pageSlugParamSchema }) params: { slug: string },
  ): Promise<CmsPageDto> {
    const page = await this.pageService.getPageBySlug(params.slug);
    if (!page) throw new NotFoundException('Page introuvable.');
    return page;
  }

  @Get(':id')
  getPage(
    @Param({ schema: pageIdParamSchema }) params: { id: string },
  ): Promise<CmsPageDto> {
    return this.pageService.getPage(params.id);
  }

  @Post()
  createPage(
    @Body({ schema: pageFormSchema }) input: PageFormDto,
  ): Promise<CmsPageDto> {
    return this.pageService.createPage(input);
  }

  @Put(':id')
  updatePage(
    @Param({ schema: pageIdParamSchema }) params: { id: string },
    @Body({ schema: pageFormSchema }) input: PageFormDto,
  ): Promise<CmsPageDto> {
    return this.pageService.updatePage(params.id, input);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deletePage(
    @Param({ schema: pageIdParamSchema }) params: { id: string },
  ): Promise<void> {
    await this.pageService.deletePage(params.id);
  }
}
