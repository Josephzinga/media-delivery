import 'dotenv/config';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { createObserveModule } from '@nestjs/observe';
import { AppCacheModule } from '../cache/cache.module.js';
import { validateEnvironment } from '../config/environment.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { CmsModule } from './cms/cms.module.js';
import { UserModule } from './user/user.module.js';
import { MinioModule } from './minio/minio.module.js';
import { MediaModule } from './media/media.module.js';
import { GraphQLModule } from '@nestjs/graphql';
import { AppGraphQLModule } from '../graphql/graphql.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validate: validateEnvironment,
    }),
    AppCacheModule,
    MinioModule,
    UserModule,
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'api-nest',
    }),
    PrismaModule,
    AuthModule,
    CmsModule,
    MediaModule,
    AppGraphQLModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
