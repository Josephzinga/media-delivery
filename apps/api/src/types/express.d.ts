import { AuthUser } from '@scom/shared';

declare global {
  namespace Express {
    interface User extends AuthUser {}
  }
}
