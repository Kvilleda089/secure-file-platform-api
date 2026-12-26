import {
  HttpException,
  HttpStatus,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import * as argon2 from 'argon2';
import { handleError } from 'src/database/helpers/handle-error';
import { PrismaService } from 'src/database/prisma.service';
import {
  createToken,
  hashToken,
  LOCK_WINDOW_MS,
  MAX_FAILED_ATTEMPTS,
  SESSION_TTL_MS,
} from '../../domain/helpers/session.helper';
import { LoginActor } from '../../domain/interface/login-actor.interface';
import { LoginResult } from '../../domain/interface/login-result.interface';
import { LoginCommand } from '../impl/login.command';

@CommandHandler(LoginCommand)
export class LoginHandler implements ICommandHandler<LoginCommand> {
  private readonly logger = new Logger(LoginHandler.name);
  // Se verifica cuando el usuario no existe, para que ambos casos tarden igual
  private readonly dummyHash = argon2.hash('usuario-inexistente');

  constructor(private readonly prismaService: PrismaService) {}

  async execute(command: LoginCommand): Promise<LoginResult> {
    try {
      return await this.login(command);
    } catch (error) {
      handleError(error, this.logger, 'Error al iniciar sesión');
    }
  }

  private async login({ data, ip }: LoginCommand): Promise<LoginResult> {
    const value = data.identifier.trim();
    const user = await this.findUser(value);

    // El bloqueo usa el correo, para no dar 5 intentos extra con el username
    const actor: LoginActor = {
      actorEmail: user?.email ?? value.toLowerCase(),
      actorUserId: user?.id,
      actorAreaId: user?.areaId,
      ipAddress: ip,
    };
    await this.assertNotLocked(actor);

    const validPassword = await argon2.verify(
      user?.passwordHash ?? (await this.dummyHash),
      data.password,
    );
    if (!user || !validPassword || !user.isActive) {
      return this.rejectLogin(actor);
    }

    const token = await this.openSession(user.id, actor);
    const { id, firstName, lastName, role } = user;
    this.logger.log(`Usuario ${id} inició sesión`);
    return { token, user: { id, firstName, lastName, role: role.code } };
  }

  private findUser(value: string) {
    return this.prismaService.user.findUnique({
      where: value.includes('@')
        ? { email: value.toLowerCase() }
        : { username: value.toUpperCase() },
      include: { role: true },
    });
  }

  private async rejectLogin(actor: LoginActor): Promise<never> {
    await this.prismaService.auditLog.create({
      data: { action: 'LOGIN_FAILED', ...actor },
    });
    throw new UnauthorizedException('Credenciales inválidas');
  }

  /** Crea la sesión, registra el ingreso y devuelve el token. */
  private async openSession(
    userId: string,
    actor: LoginActor,
  ): Promise<string> {
    const token = createToken();
    await this.prismaService.$transaction([
      this.prismaService.session.create({
        data: {
          userId,
          tokenHash: hashToken(token),
          expiresAt: new Date(Date.now() + SESSION_TTL_MS),
        },
      }),
      this.prismaService.auditLog.create({
        data: { action: 'LOGIN', ...actor },
      }),
    ]);
    return token;
  }

  /** Cuenta los fallos por correo + IP desde el último ingreso correcto. */
  private async assertNotLocked(actor: LoginActor): Promise<void> {
    const { actorEmail, ipAddress } = actor;
    const where = { actorEmail, ipAddress };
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
        data: { action: 'LOGIN_FAILED', ...actor, detail: 'BLOCKED' },
      });
      throw new HttpException(
        'Demasiados intentos. Intenta más tarde',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }
}
