import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import {
  slugSchema,
  type PublicService,
  type PublicSettings,
} from '@scom/shared';
import { CmsService } from './cms.service.js';

@Controller('public')
export class PublicController {
  constructor(private readonly cmsService: CmsService) {}

  @Get('settings')
  getSettings(): Promise<PublicSettings> {
    return this.cmsService.getPublicSettings();
  }

  @Get('services')
  async listServices(): Promise<PublicService[]> {
    const srv = await this.cmsService.listPublicServices();
    console.log('SErvices: ', srv);

    return srv;
  }

  @Get('services/:slug')
  async getService(
    @Param('slug', { schema: slugSchema }) slug: string,
  ): Promise<PublicService> {
    const service = await this.cmsService.getPublicService(slug);
    if (!service) throw new NotFoundException('Service introuvable.');
    return service;
  }
}
