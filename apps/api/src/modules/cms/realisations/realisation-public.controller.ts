import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { z } from 'zod';
import { slugSchema, type CmsRealisation as CmsRealisationDto } from '@scom/shared';
import { Public } from '../../../common/decorators/public.decorator.js';
import { RealisationService } from './realisation.service.js';

const publicListQuerySchema = z.object({
  featured: z.enum(['true', 'false']).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
  service: z.string().trim().max(160).optional(),
});

@Controller('public')
export class RealisationPublicController {
  constructor(private readonly realisationService: RealisationService) {}

  @Public()
  @Get('realisations')
  listRealisations(
    @Query({ schema: publicListQuerySchema })
    query: z.infer<typeof publicListQuerySchema>,
  ): Promise<CmsRealisationDto[]> {
    return this.realisationService.listPublicRealisations({
      featured:
        query.featured === undefined ? undefined : query.featured === 'true',
      limit: query.limit,
      service: query.service,
    });
  }

  @Public()
  @Get('realisations/:slug')
  async getRealisation(
    @Param('slug', { schema: slugSchema }) slug: string,
  ): Promise<CmsRealisationDto> {
    const realisation =
      await this.realisationService.getPublicRealisationBySlug(slug);
    if (!realisation) throw new NotFoundException('Réalisation introuvable.');
    return realisation;
  }
}
