import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { slugSchema, type PublicService } from '@scom/shared';
import { Public } from '../../../common/decorators/public.decorator.js';
import { ServicesService } from './service.service.js';

@Controller('public')
export class ServicePublicController {
  constructor(private readonly servicesService: ServicesService) {}

  @Public()
  @Get('services')
  listServices(): Promise<PublicService[]> {
    return this.servicesService.listPublicServices();
  }

  @Public()
  @Get('services/:slug')
  async getService(
    @Param('slug', { schema: slugSchema }) slug: string,
  ): Promise<PublicService> {
    const service = await this.servicesService.getPublicService(slug);
    if (!service) throw new NotFoundException('Service introuvable.');
    return service;
  }
}
