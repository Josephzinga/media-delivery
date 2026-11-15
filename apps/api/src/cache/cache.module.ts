import { CacheModule as NestCacheModule } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createKeyv } from '@keyv/redis';
import { Logger } from '@nestjs/common';

const logger = new Logger('RedisCache');

@Module({
  imports: [
    NestCacheModule.registerAsync({
      isGlobal: true,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const redisStore = createKeyv(configService.getOrThrow<string>('REDIS_URL'), {
          namespace: 'scom',
        });

        // Keyv lève une erreur non gérée si aucun écouteur n'estattached à Redis.
        redisStore.on('error', (error: unknown) => {
          logger.error('Erreur du store Redis', error instanceof Error ? error.stack : String(error));
        });

        return {
          stores: [redisStore],
          ttl: 300_000,
        };
      },
    }),
  ],
  exports: [NestCacheModule],
})
export class AppCacheModule {}
