import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  publicSettingsSchema,
  serviceFormSchema,
  serviceIdParamSchema,
  type CmsService as CmsServiceDto,
  type PublicSettings,
  type ServiceFormValues,
} from '@scom/shared';
import { SessionAuthGuard } from '../auth/guards/session-auth.guard.js';
import { CmsService } from './cms.service.js';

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

  @Get('services')
  listServices(): Promise<CmsServiceDto[]> {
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
    @Body({ schema: serviceFormSchema }) input: ServiceFormValues,
  ): Promise<CmsServiceDto> {
    return this.cmsService.createService(input);
  }

  @Put('services/:id')
  updateService(
    @Param({ schema: serviceIdParamSchema }) params: { id: string },
    @Body({ schema: serviceFormSchema }) input: ServiceFormValues,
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
}
