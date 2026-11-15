import { Injectable } from '@nestjs/common';
import crypto, { randomInt } from 'node:crypto';
import { PrismaService } from '../../../prisma/prisma.service.js';

const SESSION_EXPIRES_DAY = 10;

@Injectable()
export class SessionService {
  constructor(private readonly prisma: PrismaService) {}

  async createUserSession(userId: string) {
    const refreshToken = this.generateToken(16);
    const hashToken = this.hashToken(refreshToken);
    const expires = new Date(
      Date.now() + 1000 * 60 * 60 * 24 * SESSION_EXPIRES_DAY,
    );

    const session = await this.prisma.session.create({
      data: {
        userId,
        sessionToken: hashToken,
        expires,
      },
    });

    return {
      ...session,
      sessionToken: refreshToken,
      userId: session.userId as string,
      expires: session.expires.toISOString(),
    };
  }

  generateToken(len = 32) {
    return crypto.randomBytes(len).toString('hex');
  }

  hashToken(token: string) {
    return crypto.createHash('sha256').update(token).digest('hex');
  }
  generate6Code() {
    const code = randomInt(100000, 1000000);
    return code.toString();
  }

  hashCode(code: string) {
    return this.hashToken(code);
  }

  randomUUID() {
    return crypto.randomUUID().toString();
  }
}
