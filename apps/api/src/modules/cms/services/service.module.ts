import { Module } from '@nestjs/common';
import { ServicesService } from './service.service.js';
import { ServicesController } from './service.controller.js';
import { ServicePublicController } from './service-public.controller.js';

@Module({
  providers: [ServicesService],
  controllers: [ServicesController, ServicePublicController],
})
export class ServiceModule {}
