import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Client } from 'minio';
import { MINIO_CLIENT } from '../../constant/minio.constant.js';
import { MinioService } from './minio.service.js';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: MINIO_CLIENT,
      inject: [ConfigService],
      useFactory: (config: ConfigService): Client => {
        return new Client({
          endPoint: config.getOrThrow<string>('MINIO_ENDPOINT'),
          port: Number(config.getOrThrow('MINIO_PORT')),
          useSSL: config.getOrThrow('MINIO_USE_SSL') === 'true',
          accessKey: config.getOrThrow<string>('MINIO_ACCESS_KEY'),
          secretKey: config.getOrThrow<string>('MINIO_SECRET_KEY'),
        });
      },
    },
    MinioService,
  ],
  exports: [MINIO_CLIENT, MinioService],
})
export class MinioModule {}
