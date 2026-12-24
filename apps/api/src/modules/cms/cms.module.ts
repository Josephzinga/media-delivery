import { Module } from '@nestjs/common';
import { CmsController } from './cms.controller.js';
import { CmsService } from './cms.service.js';
import { PublicController } from './public.controller.js';
import { PageModule } from './pages/page.module.js';
import { RealisationModule } from './realisations/realisation.module.js';
import { ServiceModule } from './services/service.module.js';
import { TenderModule } from './tenders/tender.module.js';
import { CmsHelperModule } from './helpers/cms-helper.module.js';

@Module({
  imports: [
    CmsHelperModule,
    ServiceModule,
    RealisationModule,
    PageModule,
    TenderModule,
  ],
  controllers: [PublicController, CmsController],
  providers: [CmsService],
  exports: [CmsService],
})
export class CmsModule {}
