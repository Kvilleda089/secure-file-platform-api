import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { hashToken } from '../../domain/helpers/session.helper';
import { LogoutCommand } from '../impl/logout.command';
import { PrismaService } from 'src/database/prisma.service';

@CommandHandler(LogoutCommand)
export class LogoutHandler implements ICommandHandler<LogoutCommand> {
  constructor(private readonly prismaService: PrismaService) {}

  async execute({ token, ip }: LogoutCommand): Promise<void> {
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
  }
}
