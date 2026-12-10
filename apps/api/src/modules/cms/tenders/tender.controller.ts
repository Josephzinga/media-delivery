import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  tenderFormSchema,
  tenderIdParamSchema,
  type CmsTender,
  type TenderFormSchema,
} from '@scom/shared';
import { SessionAuthGuard } from '../../auth/guards/session-auth.guard.js';
import { TenderService } from './tender.service.js';

@Controller('cms/tenders')
@UseGuards(SessionAuthGuard)
export class TenderController {
  constructor(private readonly tenderService: TenderService) {}

  @Get()
  listTenders(): Promise<CmsTender[]> {
    return this.tenderService.listTenders();
  }

  @Get(':id')
  getTender(
    @Param({ schema: tenderIdParamSchema }) params: { id: string },
  ): Promise<CmsTender> {
    return this.tenderService.getTender(params.id);
  }

  @Post()
  createTender(
    @Body({ schema: tenderFormSchema }) input: TenderFormSchema,
  ): Promise<CmsTender> {
    return this.tenderService.createTender(input);
  }

  @Put(':id')
  updateTender(
    @Param({ schema: tenderIdParamSchema }) params: { id: string },
    @Body({ schema: tenderFormSchema }) input: TenderFormSchema,
  ): Promise<CmsTender> {
    return this.tenderService.updateTender(params.id, input);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteTender(
    @Param({ schema: tenderIdParamSchema }) params: { id: string },
  ): Promise<void> {
    await this.tenderService.deleteTender(params.id);
  }
}
