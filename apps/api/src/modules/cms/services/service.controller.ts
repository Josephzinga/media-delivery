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
  ServiceFormSchema,
  serviceIdParamSchema,
  type CmsService as CmsServiceDto,
} from '@scom/shared';
import { SessionAuthGuard } from '../../auth/guards/session-auth.guard.js';
import { ServicesService } from './service.service.js';

@Controller('cms/services')
@UseGuards(SessionAuthGuard)
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Get()
  listServices(): Promise<CmsServiceDto[]> {
    return this.servicesService.listServices();
  }

  @Get(':id')
  getService(
    @Param({ schema: serviceIdParamSchema }) params: { id: string },
  ): Promise<CmsServiceDto> {
    return this.servicesService.getService(params.id);
  }

  @Post()
  createService(
    @Body({ schema: ServiceFormSchema }) input: ServiceFormSchema,
  ): Promise<CmsServiceDto> {
    return this.servicesService.createService(input);
  }

  @Put(':id')
  updateService(
    @Param({ schema: serviceIdParamSchema }) params: { id: string },
    @Body({ schema: ServiceFormSchema }) input: ServiceFormSchema,
  ): Promise<CmsServiceDto> {
    return this.servicesService.updateService(params.id, input);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteService(
    @Param({ schema: serviceIdParamSchema }) params: { id: string },
  ): Promise<void> {
    await this.servicesService.deleteService(params.id);
  }
}
