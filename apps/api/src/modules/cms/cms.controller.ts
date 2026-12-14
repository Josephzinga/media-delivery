import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  pageFormSchema,
  pageIdParamSchema,
  publicSettingsSchema,
  RealisationFormSchema,
  RealisationQuickUpdateSchema,
  realisationIdParamSchema,
  ServiceFormSchema,
  serviceIdParamSchema,
  type CmsPage as CmsPageDto,
  type CmsRealisation as CmsRealisationDto,
  type CmsService as CmsServiceDto,
  type PageFormSchema as PageFormDto,
  type PublicSettings,
} from '@scom/shared';
import { SessionAuthGuard } from '../auth/guards/session-auth.guard.js';
import { CmsService } from './cms.service.js';
import { Public } from '../../common/decorators/public.decorator.js';

@Controller('cms')
@UseGuards(SessionAuthGuard)
export class CmsController {
  constructor(private readonly cmsService: CmsService) {}

  @Get('settings')
  getSettings(): Promise<PublicSettings> {
    return this.cmsService.getPublicSettings();
  }

  @Put('settings')
  updateSettings(
    @Body({ schema: publicSettingsSchema }) settings: PublicSettings,
  ): Promise<PublicSettings> {
    return this.cmsService.updatePublicSettings(settings);
  }

  @Public()
  @Get('services')
  listServices(): Promise<CmsServiceDto[]> {
    console.log('Controller: ');
    return this.cmsService.listServices();
  }

  @Get('services/:id')
  getService(
    @Param({ schema: serviceIdParamSchema }) params: { id: string },
  ): Promise<CmsServiceDto> {
    return this.cmsService.getService(params.id);
  }

  @Post('services')
  createService(
    @Body({ schema: ServiceFormSchema }) input: ServiceFormSchema,
  ): Promise<CmsServiceDto> {
    return this.cmsService.createService(input);
  }

  @Put('services/:id')
  updateService(
    @Param({ schema: serviceIdParamSchema }) params: { id: string },
    @Body({ schema: ServiceFormSchema }) input: ServiceFormSchema,
  ): Promise<CmsServiceDto> {
    return this.cmsService.updateService(params.id, input);
  }

  @Delete('services/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteService(
    @Param({ schema: serviceIdParamSchema }) params: { id: string },
  ): Promise<void> {
    await this.cmsService.deleteService(params.id);
  }

  @Public()
  @Get('realisations')
  listRealisations(): Promise<CmsRealisationDto[]> {
    return this.cmsService.listRealisations();
  }

  @Get('realisations/:id')
  getRealisation(
    @Param({ schema: realisationIdParamSchema }) params: { id: string },
  ): Promise<CmsRealisationDto> {
    return this.cmsService.getRealisation(params.id);
  }

  @Post('realisations')
  createRealisation(
    @Body({ schema: RealisationFormSchema }) input: RealisationFormSchema,
  ): Promise<CmsRealisationDto> {
    return this.cmsService.createRealisation(input);
  }

  @Put('realisations/:id')
  updateRealisation(
    @Param({ schema: realisationIdParamSchema }) params: { id: string },
    @Body({ schema: RealisationFormSchema }) input: RealisationFormSchema,
  ): Promise<CmsRealisationDto> {
    return this.cmsService.updateRealisation(params.id, input);
  }

  @Patch('realisations/:id')
  quickUpdateRealisation(
    @Param({ schema: realisationIdParamSchema }) params: { id: string },
    @Body({ schema: RealisationQuickUpdateSchema })
    input: RealisationQuickUpdateSchema,
  ): Promise<CmsRealisationDto> {
    return this.cmsService.quickUpdateRealisation(params.id, input);
  }

  @Delete('realisations/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteRealisation(
    @Param({ schema: realisationIdParamSchema }) params: { id: string },
  ): Promise<void> {
    await this.cmsService.deleteRealisation(params.id);
  }

  @Get('pages')
  listPages(): Promise<CmsPageDto[]> {
    return this.cmsService.listPages();
  }

  @Get('pages/:id')
  getPage(
    @Param({ schema: pageIdParamSchema }) params: { id: string },
  ): Promise<CmsPageDto> {
    return this.cmsService.getPage(params.id);
  }

  @Post('pages')
  createPage(@Body({ schema: pageFormSchema }) input: PageFormDto): Promise<CmsPageDto> {
    return this.cmsService.createPage(input);
  }

  @Put('pages/:id')
  updatePage(
    @Param({ schema: pageIdParamSchema }) params: { id: string },
    @Body({ schema: pageFormSchema }) input: PageFormDto,
  ): Promise<CmsPageDto> {
    return this.cmsService.updatePage(params.id, input);
  }

  @Delete('pages/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deletePage(
    @Param({ schema: pageIdParamSchema }) params: { id: string },
  ): Promise<void> {
    await this.cmsService.deletePage(params.id);
  }
}
