import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthGuard } from '@nestjs/passport';
import {
  SESSION_COOKIE_NAME,
  authUserResponseSchema,
  logoutResponseSchema,
  type AuthUser,
  type LogoutResponse,
} from '@scom/shared';
import type { Request, Response } from 'express';
import type { Session } from 'express-session';
import { AuthService } from './auth.service.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { SessionAuthGuard } from './guards/session-auth.guard.js';
import { RegisterSchema } from '@scom/shared';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { LocalAuthGuard } from './guards/local-auth.guard.js';
import { Public } from '../../common/decorators/public.decorator.js';

interface AuthenticatedRequest extends Request {
  user: AuthUser;
  session: Session & {
    passport?: {
      user?: string;
    };
  };
}

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Get('google')
  @UseGuards(AuthGuard('google'))
  googleLogin(): { status: 'redirecting' } {
    return { status: 'redirecting' };
  }

  @Post('register')
  async register(
    @Body(new ZodValidationPipe(RegisterSchema)) dto: RegisterSchema,
    @Res() res: Response,
  ) {
    return this.authService.register(dto, res);
  }

  @Public()
  @UseGuards(LocalAuthGuard)
  @Post('login')
  @HttpCode(200)
  async login(@Req() req: AuthenticatedRequest, @Res() res: Response) {
    return await this.authService.login(req.user, res);
  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleCallback(
    @Req() request: AuthenticatedRequest,
    @Res() response: Response,
  ): Promise<void> {
    await this.regenerateSession(request);
    request.session.passport = { user: request.user.id };
    await this.saveSession(request);

    response.redirect(
      new URL(
        '/dashboard',
        this.configService.getOrThrow<string>('ERP_URL'),
      ).toString(),
    );
  }

  @Get('me')
  @UseGuards(SessionAuthGuard)
  async me(@CurrentUser() currentUser: AuthUser) {
    const user =
      (await this.authService.getUserById(currentUser.id)) ?? currentUser;
    return authUserResponseSchema.parse({ user });
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(SessionAuthGuard)
  async logout(
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<LogoutResponse> {
    await new Promise<void>((resolve, reject) => {
      request.session.destroy((error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    response.clearCookie(SESSION_COOKIE_NAME, {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      secure: this.configService.get<string>('NODE_ENV') === 'production',
    });

    return logoutResponseSchema.parse({ success: true });
  }

  private regenerateSession(request: AuthenticatedRequest): Promise<void> {
    return new Promise((resolve, reject) => {
      request.session.regenerate((error) => {
        if (error) reject(error);
        else resolve();
      });
    });
  }

  private saveSession(request: AuthenticatedRequest): Promise<void> {
    return new Promise((resolve, reject) => {
      request.session.save((error) => {
        if (error) reject(error);
        else resolve();
      });
    });
  }
}
