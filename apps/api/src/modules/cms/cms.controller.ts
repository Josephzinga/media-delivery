import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { publicSettingsSchema, type PublicSettings } from '@scom/shared';
import { SessionAuthGuard } from '../auth/guards/session-auth.guard.js';
import { CmsService } from './cms.service.js';

@Controller('cms')
@UseGuards(SessionAuthGuard)
export class CmsController {
  constructor(private readonly cmsService: CmsService) {}

  @Get('settings')
  getSettings(): Promise<PublicSettings> {
    return this.cmsService.getPublicSettings();
  }

  @Put('settings')
  updateSettings(
    @Body({ schema: publicSettingsSchema }) settings: PublicSettings,
  ): Promise<PublicSettings> {
    return this.cmsService.updatePublicSettings(settings);
  }
}
