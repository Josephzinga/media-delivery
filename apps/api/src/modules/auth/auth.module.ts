import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { GoogleStrategy } from './strategies/google.strategy.js';
import { SessionSerializer } from './serializers/session.serializer.js';
import { SessionStoreService } from './session-store.service.js';
import { HashingService } from '../hashing/hashing.service.js';
import { LocalStrategy } from './strategies/local.strategy.js';
import { LocalAuthGuard } from './guards/local-auth.guard.js';
import { SessionService } from './services/session.service.js';

@Module({
  imports: [ConfigModule, PassportModule.register({ session: true })],
  controllers: [AuthController],
  providers: [
    AuthService,
    GoogleStrategy,
    SessionSerializer,
    LocalStrategy,
    LocalAuthGuard,
    SessionStoreService,
    HashingService,
    SessionService,
  ],
  exports: [AuthService, SessionStoreService],
})
export class AuthModule {}
