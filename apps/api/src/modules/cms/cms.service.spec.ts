import type { ConfigService } from '@nestjs/config';
import { DEFAULT_PUBLIC_SETTINGS } from '@scom/shared';
import { vi } from 'vitest';
import { Prisma } from '../../prisma/db/generated/client.js';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { CmsService } from './cms.service.js';

const serviceRecord = {
  id: 'service-1',
  slug: 'communication-institutionnelle',
  title: 'Communication institutionnelle',
  tagline: null,
  summary: 'Un résumé public',
  body: { type: 'doc', content: [] },
  offerings: ['Stratégie', 'Production'],
  coverId: 'media-1',
  sortOrder: 1,
  status: 'PUBLISHED',
  publishAt: null,
  unpublishAt: null,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-02T00:00:00.000Z'),
  cover: {
    id: 'media-1',
    key: 'images/couverture.jpg',
    kind: 'IMAGE',
    mime: 'image/jpeg',
    width: 1200,
    height: 800,
    alt: 'Couverture',
    variants: { thumb: 'images/couverture-thumb.jpg' },
  },
};

describe('CmsService', () => {
  let service: CmsService;
  let prisma: {
    setting: {
      findUnique: ReturnType<typeof vi.fn>;
      upsert: ReturnType<typeof vi.fn>;
    };
    service: {
      findMany: ReturnType<typeof vi.fn>;
      findFirst: ReturnType<typeof vi.fn>;
      findUnique: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
      delete: ReturnType<typeof vi.fn>;
    };
  };
  let configService: {
    get: ReturnType<typeof vi.fn>;
    getOrThrow: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    prisma = {
      setting: {
        findUnique: vi.fn(),
        upsert: vi.fn(),
      },
      service: {
        findMany: vi.fn(),
        findFirst: vi.fn(),
        findUnique: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
      },
    };
    configService = {
      get: vi.fn(),
      getOrThrow: vi.fn((key: string) => {
        if (key === 'MEDIA_PUBLIC_URL') return '/media';
        if (key === 'PUBLIC_REVALIDATE_URL') {
          return 'http://localhost:3000/api/revalidate';
        }
        throw new Error(`Configuration inattendue : ${key}`);
      }),
    };

    service = new CmsService(
      prisma as unknown as PrismaService,
      configService as unknown as ConfigService,
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('retourne les paramètres par défaut si la ligne publique est absente', async () => {
    prisma.setting.findUnique.mockResolvedValue(null);

    await expect(service.getPublicSettings()).resolves.toEqual(
      DEFAULT_PUBLIC_SETTINGS,
    );
  });

  it('retourne les paramètres par défaut si la ligne publique est invalide', async () => {
    prisma.setting.findUnique.mockResolvedValue({
      key: 'public',
      value: { agencyName: 'SCOM' },
      isPublic: true,
    });

    await expect(service.getPublicSettings()).resolves.toEqual(
      DEFAULT_PUBLIC_SETTINGS,
    );
  });

  it('demande la revalidation du tag settings après la mise à jour', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(null));
    vi.stubGlobal('fetch', fetchMock);
    configService.get.mockImplementation((key: string) =>
      key === 'REVALIDATE_SECRET' ? 'revalidate-secret' : undefined,
    );
    prisma.setting.upsert.mockResolvedValue(undefined);

    await service.updatePublicSettings(DEFAULT_PUBLIC_SETTINGS);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/api/revalidate',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          secret: 'revalidate-secret',
          tag: 'settings',
        }),
      }),
    );
  });

  it('demande la revalidation du tag services après la mise à jour', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(null));
    vi.stubGlobal('fetch', fetchMock);
    configService.get.mockImplementation((key: string) =>
      key === 'REVALIDATE_SECRET' ? 'revalidate-secret' : undefined,
    );
    prisma.service.findUnique.mockResolvedValue(serviceRecord);
    prisma.service.update.mockResolvedValue(serviceRecord);

    await service.updateService(serviceRecord.id, {
      title: serviceRecord.title,
      offerings: [],
      sortOrder: 1,
      status: 'DRAFT',
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/api/revalidate',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          secret: 'revalidate-secret',
          tag: 'services',
        }),
      }),
    );
  });

  it('filtre les services publics et transforme leurs médias', async () => {
    prisma.service.findMany.mockResolvedValue([serviceRecord]);

    const [result] = await service.listPublicServices();

    expect(prisma.service.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ status: 'PUBLISHED' }),
        include: { cover: true },
      }),
    );
    expect(result).toMatchObject({
      id: serviceRecord.id,
      slug: serviceRecord.slug,
      cover: {
        id: 'media-1',
        url: '/media/images/couverture.jpg',
        kind: 'IMAGE',
        mime: 'image/jpeg',
      },
    });
    expect(result).not.toHaveProperty('status');
    expect(result).not.toHaveProperty('createdAt');
  });

  it('préserve le corps et la couverture absents d’une mise à jour', async () => {
    prisma.service.findUnique.mockResolvedValue(serviceRecord);
    prisma.service.update.mockResolvedValue(serviceRecord);

    await service.updateService(serviceRecord.id, {
      title: '  Communication institutionnelle  ',
      offerings: ['Stratégie'],
      sortOrder: 2,
      status: 'DRAFT',
    });

    const update = prisma.service.update.mock.calls[0][0];
    expect(update.data.body).toBeUndefined();
    expect(update.data.coverId).toBeUndefined();
    expect(update.data.title).toBe('Communication institutionnelle');
  });

  it('permet de vider explicitement le corps et la couverture', async () => {
    prisma.service.findUnique.mockResolvedValue(serviceRecord);
    prisma.service.update.mockResolvedValue(serviceRecord);

    await service.updateService(serviceRecord.id, {
      title: serviceRecord.title,
      body: null,
      coverId: null,
      offerings: [],
      sortOrder: 0,
      status: 'DRAFT',
    });

    const update = prisma.service.update.mock.calls[0][0];
    expect(update.data.body).toBe(Prisma.DbNull);
    expect(update.data.coverId).toBeNull();
  });

  it('génère un slug unique à partir du titre', async () => {
    prisma.service.findUnique
      .mockResolvedValueOnce({ id: 'existing-service' })
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(serviceRecord);
    prisma.service.create.mockResolvedValue({ id: 'new-service' });

    await service.createService({
      title: 'Communication institutionnelle',
      offerings: [],
      sortOrder: 0,
      status: 'DRAFT',
    });

    expect(prisma.service.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          slug: 'communication-institutionnelle-2',
        }),
      }),
    );
  });
});
