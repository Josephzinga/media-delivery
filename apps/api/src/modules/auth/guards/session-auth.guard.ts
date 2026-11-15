import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import type { AuthUser } from '@scom/shared';

interface RequestWithUser {
  user?: AuthUser;
}

@Injectable()
export class SessionAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<RequestWithUser>();

    if (!request.user?.id) {
      throw new UnauthorizedException('Authentification requise.');
    }

    return true;
  }
}
