import { Module } from '@nestjs/common';
import { CmsController } from './cms.controller.js';
import { CmsService } from './cms.service.js';
import { PublicController } from './public.controller.js';
import { TenderModule } from './tenders/tender.module.js';

@Module({
  controllers: [PublicController, CmsController],
  providers: [CmsService],
  exports: [CmsService],
  imports: [TenderModule],
})
export class CmsModule {}
