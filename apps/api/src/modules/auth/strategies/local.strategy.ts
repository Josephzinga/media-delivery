import { Inject, Injectable, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { Cache, CACHE_MANAGER } from '@nestjs/cache-manager';
import { AuthService } from '../auth.service.js';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy, 'local') {
  constructor(
    private readonly authService: AuthService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {
    super({
      usernameField: 'identifier',
      passwordField: 'password',
      session: true,
    });
  }

  async validate(identifier: string, password: string) {
    const user = await this.authService.validateLocalUser(identifier, password);

    if (user) {
      await this.cacheManager.set(
        `user:${user.id}`,
        JSON.stringify(user),
        60000,
      );
    }
    return user;
  }
}
