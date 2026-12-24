import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  RealisationFormSchema,
  RealisationQuickUpdateSchema,
  realisationIdParamSchema,
  type CmsRealisation as CmsRealisationDto,
} from '@scom/shared';
import { SessionAuthGuard } from '../../auth/guards/session-auth.guard.js';
import { RealisationService } from './realisation.service.js';

@Controller('cms/realisations')
@UseGuards(SessionAuthGuard)
export class RealisationController {
  constructor(private readonly realisationService: RealisationService) {}

  @Get()
  listRealisations(): Promise<CmsRealisationDto[]> {
    return this.realisationService.listRealisations();
  }

  @Get(':id')
  getRealisation(
    @Param({ schema: realisationIdParamSchema }) params: { id: string },
  ): Promise<CmsRealisationDto> {
    return this.realisationService.getRealisation(params.id);
  }

  @Post()
  createRealisation(
    @Body({ schema: RealisationFormSchema }) input: RealisationFormSchema,
  ): Promise<CmsRealisationDto> {
    return this.realisationService.createRealisation(input);
  }

  @Put(':id')
  updateRealisation(
    @Param({ schema: realisationIdParamSchema }) params: { id: string },
    @Body({ schema: RealisationFormSchema }) input: RealisationFormSchema,
  ): Promise<CmsRealisationDto> {
    return this.realisationService.updateRealisation(params.id, input);
  }

  @Patch(':id')
  quickUpdateRealisation(
    @Param({ schema: realisationIdParamSchema }) params: { id: string },
    @Body({ schema: RealisationQuickUpdateSchema })
    input: RealisationQuickUpdateSchema,
  ): Promise<CmsRealisationDto> {
    return this.realisationService.quickUpdateRealisation(params.id, input);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteRealisation(
    @Param({ schema: realisationIdParamSchema }) params: { id: string },
  ): Promise<void> {
    await this.realisationService.deleteRealisation(params.id);
  }
}
