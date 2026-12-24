import { Prisma, PrismaClient } from './generated/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import { DEFAULT_PAGES } from '@scom/shared';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  for (const page of DEFAULT_PAGES) {
    await prisma.page.upsert({
      where: { slug: page.slug },
      create: {
        slug: page.slug,
        title: page.title,
        body: page.body as unknown as Prisma.InputJsonValue,
        status: 'DRAFT',
      },
      update: {
        title: page.title,
      },
    });
  }
}

main().finally(() => prisma.$disconnect());
