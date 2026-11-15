import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { vi } from 'vitest';
import { AppModule } from '../src/modules/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('API REST (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        setting: {
          findUnique: vi.fn().mockResolvedValue(null),
          upsert: vi.fn(),
        },
        service: {
          findMany: vi.fn().mockResolvedValue([]),
          findFirst: vi.fn().mockResolvedValue(null),
          findUnique: vi.fn().mockResolvedValue(null),
          create: vi.fn(),
          update: vi.fn(),
          delete: vi.fn(),
        },
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  it('expose la route racine sous /api', () => {
    return request(app.getHttpServer())
      .get('/api')
      .expect(200)
      .expect('Hello World!');
  });

  it('expose les routes publiques du CMS', async () => {
    await request(app.getHttpServer())
      .get('/api/public/settings')
      .expect(200)
      .expect(({ body }) => {
        expect(body.agencyName).toBe('SCOM');
      });

    await request(app.getHttpServer())
      .get('/api/public/services')
      .expect(200, []);
  });

  it('refuse /api/auth/me sans session', () => {
    return request(app.getHttpServer()).get('/api/auth/me').expect(401);
  });

  it('refuse /api/auth/logout sans session', () => {
    return request(app.getHttpServer()).post('/api/auth/logout').expect(401);
  });

  it('refuse les routes CMS sans session', () => {
    return request(app.getHttpServer()).get('/api/cms/services').expect(401);
  });

  afterAll(async () => {
    await app.close();
  });
});
