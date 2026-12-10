import { Module } from '@nestjs/common';
import { TenderController } from './tender.controller.js';
import { TenderPublicController } from './tender-public.controller.js';
import { TenderService } from './tender.service.js';

@Module({
  imports: [],
  providers: [TenderService],
  controllers: [TenderController, TenderPublicController],
  exports: [TenderService],
})
export class TenderModule {}
