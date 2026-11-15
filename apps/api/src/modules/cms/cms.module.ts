import { Module } from '@nestjs/common';
import { CmsController } from './cms.controller.js';
import { CmsService } from './cms.service.js';
import { PublicController } from './public.controller.js';

@Module({
  controllers: [PublicController, CmsController],
  providers: [CmsService],
  exports: [CmsService],
})
export class CmsModule {}
