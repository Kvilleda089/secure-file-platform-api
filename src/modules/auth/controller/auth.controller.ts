import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import type { Request, Response } from 'express';
import { LoginResult } from '../command/handler/login.command.handler';
import { LoginCommand } from '../command/impl/login.command';
import { LogoutCommand } from '../command/impl/logout.command';
import { LoginDto } from '../domain/dtos/login.dto';
import type { AuthUser } from '../domain/auth-user';
import {
  cookieOptions,
  SESSION_COOKIE,
  SESSION_TTL_MS,
} from '../domain/helpers/session.helper';
import { CurrentUser } from '../decorators/current-user.decorator';
import { Public } from '../decorators/public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly commandBus: CommandBus) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  async login(
    @Body() data: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { token, user } = await this.commandBus.execute<
      LoginCommand,
      LoginResult
    >(new LoginCommand(data, req.ip ?? '0.0.0.0'));

    res.cookie(SESSION_COOKIE, token, {
      ...cookieOptions,
      maxAge: SESSION_TTL_MS,
    });
    return { statusCode: 200, message: 'Sesión iniciada', data: user };
  }

  @Post('logout')
  @HttpCode(200)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const cookies = req.cookies as Record<string, string | undefined>;
    const token = cookies[SESSION_COOKIE];
    if (token)
      await this.commandBus.execute(
        new LogoutCommand(token, req.ip ?? '0.0.0.0'),
      );

    res.clearCookie(SESSION_COOKIE, cookieOptions);
    return { statusCode: 200, message: 'Sesión cerrada', data: null };
  }

  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return { statusCode: 200, message: 'Usuario autenticado', data: user };
  }
}
