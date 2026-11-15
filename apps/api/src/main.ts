import 'dotenv/config';
import { Logger, StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { type NestExpressApplication } from '@nestjs/platform-express';
import { SESSION_COOKIE_NAME } from '@scom/shared';
import session from 'express-session';
import passport from 'passport';
import { AppModule, ObserveInstrument } from './modules/app.module.js';
import { SessionStoreService } from './modules/auth/session-store.service.js';
import * as cookieParser from 'cookie-parser';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    instrument: ObserveInstrument,
  });
  const configService = app.get(ConfigService);
  const sessionStore = app.get(SessionStoreService);
  const nodeEnv = configService.getOrThrow<string>('NODE_ENV');
  const trustProxy = configService.getOrThrow<boolean>('TRUST_PROXY');
  const erpUrl = configService.getOrThrow<string>('ERP_URL');
  const allowedOrigins = new Set<string>([new URL(erpUrl).origin]);

  for (const origin of configService
    .get<string>('ALLOWED_ORIGINS', '')
    .split(',')) {
    const normalizedOrigin = origin.trim();
    if (normalizedOrigin) allowedOrigins.add(new URL(normalizedOrigin).origin);
  }

  app.setGlobalPrefix('api');
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  app.enableCors({
    origin: [...allowedOrigins],
    credentials: true,
  });
  app.enableShutdownHooks();

  if (trustProxy) {
    app.set('trust proxy', 1);
  }

  // Passport doit être initialisé avant la session, puis la session doit être
  // disponible avant passport.session() afin de désérialiser req.user.

  app.use(cookieParser.default());
  app.use(passport.initialize());
  app.use(
    session({
      name: SESSION_COOKIE_NAME,
      secret: configService.getOrThrow<string>('SESSION_SECRET'),
      store: sessionStore.store,
      resave: false,
      saveUninitialized: false,
      rolling: true,
      proxy: trustProxy,
      cookie: {
        httpOnly: true,
        secure: nodeEnv === 'production',
        sameSite: 'lax',
        maxAge: configService.getOrThrow<number>('SESSION_TTL_MS'),
        path: '/',
      },
    }),
  );
  app.use(passport.session());

  const port = configService.getOrThrow<number>('PORT');
  await app.listen(port, '0.0.0.0');

  Logger.log(
    `API REST disponible sur http://localhost:${port}/api`,
    'Bootstrap',
  );
}

await bootstrap();
