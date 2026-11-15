import { ConfigService } from '@nestjs/config';
import { Test, type TestingModule } from '@nestjs/testing';
import type { Profile } from 'passport-google-oauth20';
import { vi } from 'vitest';
import { AuthService } from '../auth.service.js';
import { GoogleStrategy } from './google.strategy.js';

const authUser = {
  id: 'user-1',
  email: 'editor@scom.ml',
  name: 'Éditeur SCOM',
  role: 'EMPLOYEE' as const,
  avatarUrl: null,
};

describe('GoogleStrategy', () => {
  let strategy: GoogleStrategy;
  let authService: { findOrCreateGoogleUser: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    authService = {
      findOrCreateGoogleUser: vi.fn().mockResolvedValue(authUser),
    };

    const config = {
      getOrThrow: vi.fn((key: string) => {
        const values: Record<string, string> = {
          GOOGLE_CLIENT_ID: 'client-id',
          GOOGLE_CLIENT_SECRET: 'client-secret',
          GOOGLE_CALLBACK_URL: 'http://localhost:3001/api/auth/google/callback',
        };
        return values[key];
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GoogleStrategy,
        { provide: ConfigService, useValue: config },
        { provide: AuthService, useValue: authService },
      ],
    }).compile();

    strategy = module.get<GoogleStrategy>(GoogleStrategy);
  });

  it('refuse un email Google non vérifié', async () => {
    const profile = {
      id: 'google-sub-1',
      displayName: 'Éditeur SCOM',
      emails: [{ value: 'editor@scom.ml', verified: false }],
      photos: [],
      _json: {},
    } as unknown as Profile;

    await expect(
      strategy.validate('token', 'refresh', profile),
    ).rejects.toThrow(
      'Le compte Google doit fournir une adresse email vérifiée.',
    );
  });

  it('crée ou retrouve le compte avec un email vérifié', async () => {
    const profile = {
      id: 'google-sub-1',
      displayName: 'Éditeur SCOM',
      emails: [{ value: 'editor@scom.ml', verified: true }],
      photos: [{ value: 'https://example.test/avatar.png' }],
      _json: {},
    } as unknown as Profile;

    await expect(
      strategy.validate('token', 'refresh', profile),
    ).resolves.toEqual(authUser);
    expect(authService.findOrCreateGoogleUser).toHaveBeenCalledWith({
      providerAccountId: 'google-sub-1',
      email: 'editor@scom.ml',
      name: 'Éditeur SCOM',
      avatarUrl: 'https://example.test/avatar.png',
    });
  });
});
