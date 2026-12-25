import {
  HttpException,
  HttpStatus,
  UnauthorizedException,
} from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import * as argon2 from 'argon2';
import { PrismaService } from 'src/database/prisma.service';
import {
  createToken,
  hashToken,
  LOCK_WINDOW_MS,
  MAX_FAILED_ATTEMPTS,
  SESSION_TTL_MS,
} from '../../domain/helpers/session.helper';
import { LoginCommand } from '../impl/login.command';

export interface LoginResult {
  token: string;
  user: { id: string; firstName: string; lastName: string; role: string };
}

@CommandHandler(LoginCommand)
export class LoginHandler implements ICommandHandler<LoginCommand> {
  // Se verifica cuando el usuario no existe, para que ambos casos tarden igual
  private readonly dummyHash = argon2.hash('usuario-inexistente');

  constructor(private readonly prismaService: PrismaService) {}

  async execute({ data, ip }: LoginCommand): Promise<LoginResult> {
    const { identifier, password } = data;
    const value = identifier.trim();

    const user = await this.prismaService.user.findUnique({
      where: value.includes('@')
        ? { email: value.toLowerCase() }
        : { username: value.toUpperCase() },
      include: { role: true },
    });

    // El bloqueo usa el correo, para no dar 5 intentos extra con el username
    const email = user?.email ?? value.toLowerCase();
    await this.assertNotLocked(email, ip);

    const validPassword = await argon2.verify(
      user?.passwordHash ?? (await this.dummyHash),
      password,
    );
    const actor = {
      actorEmail: email,
      actorUserId: user?.id,
      actorAreaId: user?.areaId,
      ipAddress: ip,
    };

    if (!user || !validPassword || !user.isActive) {
      await this.prismaService.auditLog.create({
        data: { action: 'LOGIN_FAILED', ...actor },
      });
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const token = createToken();
    await this.prismaService.$transaction([
      this.prismaService.session.create({
        data: {
          userId: user.id,
          tokenHash: hashToken(token),
          expiresAt: new Date(Date.now() + SESSION_TTL_MS),
        },
      }),
      this.prismaService.auditLog.create({
        data: { action: 'LOGIN', ...actor },
      }),
    ]);

    const { id, firstName, lastName, role } = user;
    return { token, user: { id, firstName, lastName, role: role.code } };
  }

  /** Cuenta los fallos por correo + IP desde el último ingreso correcto. */
  private async assertNotLocked(email: string, ip: string): Promise<void> {
    const where = { actorEmail: email, ipAddress: ip };
    const windowStart = new Date(Date.now() - LOCK_WINDOW_MS);
    const lastLogin = await this.prismaService.auditLog.findFirst({
      where: { ...where, action: 'LOGIN', createdAt: { gt: windowStart } },
      orderBy: { createdAt: 'desc' },
    });
    const failures = await this.prismaService.auditLog.count({
      where: {
        ...where,
        action: 'LOGIN_FAILED',
        detail: null,
        createdAt: { gt: lastLogin?.createdAt ?? windowStart },
      },
    });

    if (failures >= MAX_FAILED_ATTEMPTS) {
      // Se registra con detail para que no prolongue el bloqueo
      await this.prismaService.auditLog.create({
        data: { action: 'LOGIN_FAILED', ...where, detail: 'BLOCKED' },
      });
      throw new HttpException(
        'Demasiados intentos. Intenta más tarde',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }
}
