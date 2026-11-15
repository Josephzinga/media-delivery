import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, type Profile } from 'passport-google-oauth20';
import type { AuthUser } from '@scom/shared';
import { AuthService } from '../auth.service.js';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    super({
      clientID: configService.getOrThrow<string>('GOOGLE_CLIENT_ID'),
      clientSecret: configService.getOrThrow<string>('GOOGLE_CLIENT_SECRET'),
      callbackURL: configService.getOrThrow<string>('GOOGLE_CALLBACK_URL'),
      scope: ['email', 'profile'],
    });
  }

  async validate(
    _accessToken: string,
    _refreshToken: string,
    profile: Profile,
  ): Promise<AuthUser> {
    const email = profile.emails?.[0];

    if (
      !email?.value ||
      (!email.verified && profile._json.email_verified !== true)
    ) {
      throw new UnauthorizedException(
        'Le compte Google doit fournir une adresse email vérifiée.',
      );
    }

    const name =
      profile.displayName ||
      [profile._json.given_name, profile._json.family_name]
        .filter(Boolean)
        .join(' ') ||
      email.value.split('@')[0];

    return this.authService.findOrCreateGoogleUser({
      providerAccountId: profile.id,
      email: email.value,
      name,
      avatarUrl: profile.photos?.[0]?.value ?? null,
    });
  }
}
