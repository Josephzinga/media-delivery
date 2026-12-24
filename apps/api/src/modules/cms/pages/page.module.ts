import { Module } from '@nestjs/common';
import { PageController } from './page.controller.js';
import { PagePublicController } from './page-public.controller.js';
import { PageService } from './page.service.js';

@Module({
  providers: [PageService],
  controllers: [PageController, PagePublicController],
})
export class PageModule {}
