import { Injectable } from '@nestjs/common';
import { PassportSerializer } from '@nestjs/passport';
import type { AuthUser } from '@scom/shared';
import { AuthService } from '../auth.service.js';

@Injectable()
export class SessionSerializer extends PassportSerializer {
  constructor(private readonly authService: AuthService) {
    super();
  }

  serializeUser(user: AuthUser, done: (error: Error | null, id?: string) => void): void {
    done(null, user.id);
  }

  async deserializeUser(
    id: string,
    done: (error: unknown, user?: AuthUser | false) => void,
  ): Promise<void> {
    try {
      const user = await this.authService.getUserById(id);
      done(null, user ?? false);
    } catch (error) {
      done(error);
    }
  }
}
