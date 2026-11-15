import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { ConfigService } from '@nestjs/config';
import { Test, type TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaService } from '../../prisma/prisma.service.js';
import { HashingService } from '../hashing/hashing.service.js';
import { AuthService } from './auth.service.js';
import { SessionService } from './services/session.service.js';

const user = {
  id: 'user-1',
  email: 'editor@scom.ml',
  name: 'Éditeur SCOM',
  role: 'EMPLOYEE' as const,
  avatarUrl: null,
  isActive: true,
};

const authUser = {
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role,
  avatarUrl: user.avatarUrl,
};

describe('AuthService', () => {
  let service: AuthService;
  let prisma: {
    authAccount: { findUnique: ReturnType<typeof vi.fn>; upsert: ReturnType<typeof vi.fn> };
    user: { findUnique: ReturnType<typeof vi.fn>; update: ReturnType<typeof vi.fn>; upsert: ReturnType<typeof vi.fn> };
  };
  let cache: { get: ReturnType<typeof vi.fn>; set: ReturnType<typeof vi.fn>; del: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    prisma = {
      authAccount: {
        findUnique: vi.fn(),
        upsert: vi.fn(),
      },
      user: {
        findUnique: vi.fn(),
        update: vi.fn(),
        upsert: vi.fn(),
      },
    };
    cache = {
      get: vi.fn(),
      set: vi.fn().mockResolvedValue(undefined),
      del: vi.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: CACHE_MANAGER, useValue: cache },
        { provide: SessionService, useValue: { createUserSession: vi.fn() } },
        { provide: ConfigService, useValue: { get: vi.fn() } },
        HashingService,
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('retourne l’utilisateur mis en cache', async () => {
    cache.get.mockResolvedValue(authUser);

    await expect(service.getUserById('user-1')).resolves.toEqual(authUser);
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it('charge l’utilisateur en base et le met en cache', async () => {
    cache.get.mockResolvedValue(null);
    prisma.user.findUnique.mockResolvedValue(user);

    await expect(service.getUserById('user-1')).resolves.toEqual(authUser);
    expect(cache.set).toHaveBeenCalledWith('auth:user:user-1', authUser, 300_000);
  });

  it('réutilise le compte Google existant', async () => {
    prisma.authAccount.findUnique.mockResolvedValue({ userId: user.id, user });
    prisma.user.update.mockResolvedValue(user);

    const result = await service.findOrCreateGoogleUser({
      providerAccountId: 'google-sub-1',
      email: user.email,
      name: user.name,
      avatarUrl: null,
    });

    expect(result).toEqual(authUser);
    expect(prisma.authAccount.upsert).not.toHaveBeenCalled();
  });
});
