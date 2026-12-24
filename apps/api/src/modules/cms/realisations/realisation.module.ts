import { Module } from '@nestjs/common';
import { RealisationController } from './realisation.controller.js';
import { RealisationPublicController } from './realisation-public.controller.js';
import { RealisationService } from './realisation.service.js';

@Module({
  providers: [RealisationService],
  controllers: [RealisationController, RealisationPublicController],
})
export class RealisationModule {}
