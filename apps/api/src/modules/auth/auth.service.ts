import { CACHE_MANAGER } from '@nestjs/cache-manager';
import {
  BadRequestException,
  ConflictException,
  HttpStatus,
  Inject,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { authUserSchema, RegisterSchema, type AuthUser } from '@scom/shared';
import type { Cache } from 'cache-manager';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { GoogleIdentity } from './auth.types.js';
import { HashingService } from '../hashing/hashing.service.js';
import { Response } from 'express';
import { SessionService } from './services/session.service.js';
import { ConfigService } from '@nestjs/config';

const USER_CACHE_TTL_MS = 300_000;

interface UserRecord {
  id: string;
  email: string;
  name: string;
  role: string;
  avatarUrl: string | null;
  isActive: boolean;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
    private readonly hashingService: HashingService,
    private readonly sessionService: SessionService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterSchema, res: Response) {
    const existing = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email: { equals: dto.email, mode: 'insensitive' } },
          { phone: dto.phone },
        ],
      },
    });

    if (existing) {
      if (existing.email.toLocaleLowerCase() == dto.email?.toLocaleLowerCase())
        throw new ConflictException('Email déjà utiliser.');

      if (existing.phone == dto.phone)
        throw new ConflictException('Numéro de téléphone déjà utiliser.');
    }

    const passwordHash = await this.hashingService.hash(dto.password);

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email!,
        passwordHash,
        phone: dto.phone,
        // Les inscriptions locales ne peuvent jamais s'attribuer un rôle élevé.
        role: 'EMPLOYEE',
      },
    });

    return res.status(HttpStatus.CREATED).json({
      message: 'Compte crée avec succès.',
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
      },
    });
  }

  async login(user: AuthUser, res: Response) {
    const session = await this.sessionService.createUserSession(user.id);

    this.setResponseCookies(
      res,
      session.sessionToken,
      'refresh_token',
      new Date(session.expires),
    );
    return res.status(HttpStatus.OK).json({
      message: 'Authentification réuissie avec succès.',
      user,
    });
  }

  async validateLocalUser(identifier: string, password: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email: { equals: identifier, mode: 'insensitive' } },
          { phone: identifier },
        ],
      },
    });
    const invalidMsg = 'Votre Identifiant où mot de passe est invalide';

    if (!user) throw new BadRequestException(invalidMsg);

    const hasLocalPassword =
      typeof user.passwordHash === 'string' && user.passwordHash.length > 0;

    if (!hasLocalPassword) {
      throw new ConflictException(
        `Ce compte utilise : goole. Veuillez vous connecter avec.`,
      );
    }

    if (!user.passwordHash) return;

    const validPassword = await this.hashingService.verify(
      user.passwordHash,
      password,
    );
    if (!validPassword) {
      throw new BadRequestException(invalidMsg);
    }

    this.assertActive(user);
    return this.toAuthUser(user);
  }

  async findOrCreateGoogleUser(identity: GoogleIdentity): Promise<AuthUser> {
    const email = identity.email.trim().toLowerCase();
    const existingAccount = await this.prisma.authAccount.findUnique({
      where: {
        provider_providerAccountId: {
          provider: 'GOOGLE',
          providerAccountId: identity.providerAccountId,
        },
      },
      include: { user: true },
    });

    if (existingAccount) {
      this.assertActive(existingAccount.user);

      const user = await this.prisma.user.update({
        where: { id: existingAccount.userId },
        data: {
          name: identity.name,
          avatarUrl: identity.avatarUrl,
        },
      });

      return this.cacheUser(this.toAuthUser(user));
    }

    const user = await this.prisma.user.upsert({
      where: { email },
      update: {
        name: identity.name,
        avatarUrl: identity.avatarUrl,
      },
      create: {
        email,
        name: identity.name,
        passwordHash: null,
        avatarUrl: identity.avatarUrl,
      },
    });

    this.assertActive(user);

    await this.prisma.authAccount.upsert({
      where: {
        provider_providerAccountId: {
          provider: 'GOOGLE',
          providerAccountId: identity.providerAccountId,
        },
      },
      update: { userId: user.id },
      create: {
        userId: user.id,
        provider: 'GOOGLE',
        providerAccountId: identity.providerAccountId,
      },
    });

    return this.cacheUser(this.toAuthUser(user));
  }

  async getUserById(id: string): Promise<AuthUser | null> {
    const cached = await this.getCachedUser(id);
    if (cached) return cached;

    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user || !user.isActive) {
      await this.deleteCachedUser(id);
      return null;
    }

    return this.cacheUser(this.toAuthUser(user));
  }

  private toAuthUser(user: UserRecord): AuthUser {
    return authUserSchema.parse({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatarUrl: user.avatarUrl,
    });
  }

  private assertActive(user: UserRecord): void {
    if (!user.isActive) {
      throw new UnauthorizedException('Ce compte utilisateur est désactivé.');
    }
  }

  private async getCachedUser(id: string): Promise<AuthUser | null> {
    try {
      const cached = await this.cache.get<unknown>(this.userCacheKey(id));
      if (!cached) return null;

      const parsed = authUserSchema.safeParse(cached);
      return parsed.success ? parsed.data : null;
    } catch (error) {
      this.logger.warn(
        `Cache Redis indisponible pour la lecture de l'utilisateur ${id}: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
      return null;
    }
  }

  private async cacheUser(user: AuthUser): Promise<AuthUser> {
    try {
      await this.cache.set(this.userCacheKey(user.id), user, USER_CACHE_TTL_MS);
    } catch (error) {
      this.logger.warn(
        `Cache Redis indisponible pour l'écriture de l'utilisateur ${user.id}: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }

    return user;
  }

  private setResponseCookies(
    res: Response,
    sessionToken: string,
    name: string,
    expires: Date,
  ) {
    res.cookie(name, sessionToken, {
      httpOnly: true,
      secure: this.configService.get('NODE_ENV') === 'production',
      sameSite: 'lax',
      maxAge: expires.getTime() - Date.now(),
    });
  }

  private async deleteCachedUser(id: string): Promise<void> {
    try {
      await this.cache.del(this.userCacheKey(id));
    } catch {
      // Une indisponibilité du cache ne doit pas empêcher la révocation applicative.
    }
  }

  private userCacheKey(id: string): string {
    return `auth:user:${id}`;
  }
}
