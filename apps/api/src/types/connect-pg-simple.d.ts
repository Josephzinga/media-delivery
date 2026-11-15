declare module 'connect-pg-simple' {
  import type { Store } from 'express-session';
  import type { Pool } from 'pg';

  interface PgStoreOptions {
    pool?: Pool;
    tableName?: string;
    schemaName?: string;
    createTableIfMissing?: boolean;
    ttl?: number;
    disableTouch?: boolean;
    pruneSessionInterval?: false | number;
  }

  interface ExpressSessionApi {
    Store: typeof Store;
  }

  type PgStoreConstructor = new (options?: PgStoreOptions) => Store;

  function connectPgSimple(session: ExpressSessionApi): PgStoreConstructor;

  export = connectPgSimple;
}
