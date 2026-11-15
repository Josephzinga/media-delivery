import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import connectPgSimple from 'connect-pg-simple';
import session, { type Store } from 'express-session';
import { Pool } from 'pg';

@Injectable()
export class SessionStoreService implements OnModuleDestroy {
  readonly store: Store;

  private readonly pool: Pool;

  constructor(configService: ConfigService) {
    this.pool = new Pool({
      connectionString: configService.getOrThrow<string>('DATABASE_URL'),
      max: 10,
    });

    const PgStore = connectPgSimple(session);

    this.store = new PgStore({
      pool: this.pool,
      tableName: 'Session',
      schemaName: 'public',
      createTableIfMissing: true,
      ttl: Math.ceil(configService.getOrThrow<number>('SESSION_TTL_MS') / 1000),
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }
}
