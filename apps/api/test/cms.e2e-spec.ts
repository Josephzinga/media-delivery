import {
  type ExecutionContext,
  type INestApplication,
  NotFoundException,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { AuthUser, CmsService as CmsServiceDto } from '@scom/shared';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { vi } from 'vitest';
import { CmsController } from '../src/modules/cms/cms.controller.js';
import { CmsService } from '../src/modules/cms/cms.service.js';
import { PublicController } from '../src/modules/cms/public.controller.js';
import { SessionAuthGuard } from '../src/modules/auth/guards/session-auth.guard.js';

const authUser: AuthUser = {
  id: 'user-1',
  email: 'editor@scom.ml',
  name: 'Éditeur SCOM',
  role: 'EMPLOYEE',
  avatarUrl: null,
};

const cmsServiceDto: CmsServiceDto = {
  id: 'service-1',
  slug: 'communication-institutionnelle',
  title: 'Communication institutionnelle',
  tagline: null,
  summary: null,
  body: null,
  offerings: [],
  cover: null,
  coverId: null,
  sortOrder: 0,
  status: 'DRAFT',
  publishAt: null,
  unpublishAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

const testSessionGuard = {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{ user?: AuthUser }>();
    request.user = authUser;
    return true;
  },
};

describe('API CMS (e2e)', () => {
  let app: INestApplication<App>;
  let cmsService: {
    getPublicSettings: ReturnType<typeof vi.fn>;
    updatePublicSettings: ReturnType<typeof vi.fn>;
    listPublicServices: ReturnType<typeof vi.fn>;
    getPublicService: ReturnType<typeof vi.fn>;
    listServices: ReturnType<typeof vi.fn>;
    getService: ReturnType<typeof vi.fn>;
    createService: ReturnType<typeof vi.fn>;
    updateService: ReturnType<typeof vi.fn>;
    deleteService: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    cmsService = {
      getPublicSettings: vi.fn().mockResolvedValue({
        agencyName: 'SCOM',
        slogan: 'Au cœur de votre visibilité',
        phones: ['+223 78 73 53 18'],
        email: 'contact@scom.ml',
        address: 'Bamako, Mali',
        rccm: null,
        whatsapp: null,
        socials: {
          facebook: null,
          tiktok: null,
          x: null,
          youtube: null,
          instagram: null,
        },
      }),
      updatePublicSettings: vi.fn(),
      listPublicServices: vi.fn().mockResolvedValue([]),
      getPublicService: vi.fn().mockResolvedValue(null),
      listServices: vi.fn().mockResolvedValue([cmsServiceDto]),
      getService: vi.fn().mockResolvedValue(cmsServiceDto),
      createService: vi.fn().mockResolvedValue(cmsServiceDto),
      updateService: vi.fn().mockResolvedValue(cmsServiceDto),
      deleteService: vi.fn().mockResolvedValue(undefined),
    };

    const module = await Test.createTestingModule({
      controllers: [PublicController, CmsController],
      providers: [{ provide: CmsService, useValue: cmsService }],
    })
      .overrideGuard(SessionAuthGuard)
      .useValue(testSessionGuard)
      .compile();

    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    await app.init();
  });

  it('expose les paramètres publics', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/public/settings')
      .expect(200);

    expect(response.body.agencyName).toBe('SCOM');
  });

  it('expose la liste et le détail des services publics', async () => {
    await request(app.getHttpServer())
      .get('/api/public/services')
      .expect(200, []);

    await request(app.getHttpServer())
      .get('/api/public/services/inconnu')
      .expect(404);
  });

  it('expose les routes CMS à une session authentifiée', async () => {
    await request(app.getHttpServer())
      .get('/api/cms/services')
      .expect(200, [cmsServiceDto]);
  });

  it('valide le contrat du service avant le CRUD', async () => {
    await request(app.getHttpServer())
      .post('/api/cms/services')
      .send({ title: '', offerings: [], sortOrder: 0, status: 'DRAFT' })
      .expect(400);

    expect(cmsService.createService).not.toHaveBeenCalled();
  });

  it('exécute le CRUD CMS', async () => {
    const payload = {
      title: 'Communication institutionnelle',
      offerings: ['Stratégie'],
      sortOrder: 1,
      status: 'DRAFT',
    };

    await request(app.getHttpServer())
      .post('/api/cms/services')
      .send(payload)
      .expect(201, cmsServiceDto);

    await request(app.getHttpServer())
      .put('/api/cms/services/service-1')
      .send(payload)
      .expect(200, cmsServiceDto);

    await request(app.getHttpServer())
      .delete('/api/cms/services/service-1')
      .expect(204);

    expect(cmsService.createService).toHaveBeenCalledWith(payload);
    expect(cmsService.updateService).toHaveBeenCalledWith('service-1', payload);
    expect(cmsService.deleteService).toHaveBeenCalledWith('service-1');
  });

  it('retourne 404 pour un service CMS inexistant', async () => {
    cmsService.getService.mockRejectedValue(
      new NotFoundException('Service introuvable.'),
    );

    await request(app.getHttpServer())
      .get('/api/cms/services/inconnu')
      .expect(404);
  });

  afterEach(async () => {
    await app.close();
  });
});
