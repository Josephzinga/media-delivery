import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Res,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { PublicMedia } from '@scom/shared';
import type { Response } from 'express';
import multer from 'multer';
import { SessionAuthGuard } from '../auth/guards/session-auth.guard.js';
import { MAX_DOCUMENT_SIZE, MAX_IMAGE_SIZE } from './media.constants.js';
import { MediaService } from './media.service.js';

@Controller('cms/media')
@UseGuards(SessionAuthGuard)
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: multer.memoryStorage(),
      limits: { fileSize: MAX_IMAGE_SIZE, files: 1 },
    }),
  )
  uploadImage(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body('alt') alt?: string,
  ): Promise<PublicMedia> {
    return this.mediaService.uploadImage(file, alt);
  }

  @Post('pages/:slug/media')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: multer.memoryStorage(),
      limits: { fileSize: MAX_DOCUMENT_SIZE, files: 1 },
    }),
  )
  uploadPageMedia(
    @Param('slug') slug: string,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body('alt') alt?: string,
  ): Promise<PublicMedia> {
    return this.mediaService.uploadPageMedia(slug, file, alt);
  }

  @Patch(':id/alt')
  updateAlt(
    @Param('id') id: string,
    @Body('alt') alt?: string,
  ): Promise<PublicMedia> {
    return this.mediaService.updateAlt(id, alt);
  }
}

@Controller('media')
export class PublicMediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Get(':key')
  async getMedia(
    @Param('key') key: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<StreamableFile> {
    return this.serveMedia(key, response);
  }

  /** Clés imbriquées `slug/mediaId` servies sous /media/slug/mediaId. */
  @Get('*splat')
  async getMediaByPath(
    @Param('splat') splat: string | string[] | undefined,
    @Res({ passthrough: true }) response: Response,
  ): Promise<StreamableFile> {
    const key = Array.isArray(splat) ? splat.join('/') : (splat ?? '');
    return this.serveMedia(key, response);
  }

  private async serveMedia(
    key: string,
    response: Response,
  ): Promise<StreamableFile> {
    const { stream, stat } = await this.mediaService.getObject(key);
    const contentType = stat.metaData['content-type'] ?? 'application/octet-stream';

    response.setHeader('Content-Type', contentType);
    response.setHeader('Content-Length', stat.size);
    response.setHeader('Cache-Control', 'public, max-age=31536000, immutable');

    return new StreamableFile(stream);
  }
}
