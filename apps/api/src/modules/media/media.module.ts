import { Module } from '@nestjs/common';
import { MediaController, PublicMediaController } from './media.controller.js';
import { MediaService } from './media.service.js';
import { MinioModule } from '../minio/minio.module.js';

@Module({
  imports: [MinioModule],
  controllers: [MediaController, PublicMediaController],
  providers: [MediaService],
  exports: [MediaService],
})
export class MediaModule {}
