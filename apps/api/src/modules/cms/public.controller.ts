import { Controller, Get } from '@nestjs/common';
import type { PublicSettings } from '@scom/shared';
import { CmsService } from './cms.service.js';

@Controller('public')
export class PublicController {
  constructor(private readonly cmsService: CmsService) {}

  @Get('settings')
  getSettings(): Promise<PublicSettings> {
    return this.cmsService.getPublicSettings();
  }
}
