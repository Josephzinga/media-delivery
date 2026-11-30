import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'src/prisma/db/schema.prisma',
  migrations: {
    path: 'src/prisma/db/migrations',
    seed: 'tsx src/prisma/db/seed-service.ts',
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
