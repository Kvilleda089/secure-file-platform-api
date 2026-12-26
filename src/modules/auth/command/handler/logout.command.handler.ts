import { Logger } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { handleError } from 'src/database/helpers/handle-error';
import { PrismaService } from 'src/database/prisma.service';
import { hashToken } from '../../domain/helpers/session.helper';
import { LogoutCommand } from '../impl/logout.command';

@CommandHandler(LogoutCommand)
export class LogoutHandler implements ICommandHandler<LogoutCommand> {
  private readonly logger = new Logger(LogoutHandler.name);

  constructor(private readonly prismaService: PrismaService) {}

  async execute(command: LogoutCommand): Promise<void> {
    try {
      return await this.logout(command);
    } catch (error) {
      handleError(error, this.logger, 'Error al cerrar sesión');
    }
  }

  private async logout({ token, ip }: LogoutCommand): Promise<void> {
    const session = await this.prismaService.session.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { user: true },
    });
    if (!session || session.revokedAt || session.expiresAt < new Date()) return;

    await this.prismaService.$transaction([
      this.prismaService.session.update({
        where: { id: session.id },
        data: { revokedAt: new Date() },
      }),
      this.prismaService.auditLog.create({
        data: {
          action: 'LOGOUT',
          actorUserId: session.userId,
          actorEmail: session.user.email,
          actorAreaId: session.user.areaId,
          ipAddress: ip,
        },
      }),
    ]);
    this.logger.log(`Usuario ${session.userId} cerró sesión`);
  }
}
