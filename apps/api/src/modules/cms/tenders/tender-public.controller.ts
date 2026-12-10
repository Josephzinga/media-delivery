import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import {
  publicTenderListSchema,
  publicTendersQuerySchema,
  tenderSlugParamSchema,
  type PublicTender,
  type PublicTendersQuery,
} from '@scom/shared';
import { Public } from '../../../common/decorators/public.decorator.js';
import { TenderService } from './tender.service.js';

@Controller('public/tenders')
export class TenderPublicController {
  constructor(private readonly tenderService: TenderService) {}

  @Public()
  @Get('/')
  async listTenders(
    @Query({ schema: publicTendersQuerySchema }) query: PublicTendersQuery,
  ): Promise<PublicTender[]> {
    const tenders = await this.tenderService.listPublicTenders(query);
    return tenders;
  }

  @Public()
  @Get('/:slug')
  async getTender(
    @Param({ schema: tenderSlugParamSchema }) params: { slug: string },
  ): Promise<PublicTender> {
    const tender = await this.tenderService.getPublicTenderBySlug(params.slug);
    if (!tender) throw new NotFoundException('Appel d’offres introuvable.');
    return tender;
  }

  @Public()
  @Post('/:slug/click')
  @HttpCode(HttpStatus.NO_CONTENT)
  async registerClick(
    @Param({ schema: tenderSlugParamSchema }) params: { slug: string },
  ): Promise<void> {
    await this.tenderService.registerClick(params.slug);
  }
}
