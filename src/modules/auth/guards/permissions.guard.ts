import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  hasPermission,
  Permission,
} from 'src/common/permissions/permissions.policy';
import { PrismaService } from 'src/database/prisma.service';
import { REQUIRED_PERMISSION } from '../decorators/require-permission.decorator';
import { AuthRequest } from '../domain/interface/auth-user';

@Injectable()
export class PermissionsGuard implements CanActivate {
  private readonly logger = new Logger(PermissionsGuard.name);

  constructor(
    private readonly reflector: Reflector,
    private readonly prismaService: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const permission = this.reflector.getAllAndOverride<Permission>(
      REQUIRED_PERMISSION,
      [context.getHandler(), context.getClass()],
    );
    if (!permission) return true;

    const request = context.switchToHttp().getRequest<AuthRequest>();
    const { user } = request;
    if (user && hasPermission(user.role.hierarchyLevel, permission)) {
      return true;
    }

    return this.denyAccess(request, permission);
  }

  //registramos el intento en el hisotrial y respondemos 403
  private async denyAccess(
    { user, ip, method, path }: AuthRequest,
    permission: Permission,
  ): Promise<never> {
    this.logger.warn(`Permiso ${permission} denegado a ${user?.id}`);
    await this.prismaService.auditLog.create({
      data: {
        action: 'ACCESS_DENIED',
        actorUserId: user?.id,
        actorEmail: user?.email ?? 'anónimo',
        actorAreaId: user?.areaId,
        ipAddress: ip ?? '0.0.0.0',
        detail: `${method} ${path}`.slice(0, 255),
      },
    });
    throw new ForbiddenException('No tienes permiso para esta acción');
  }
}
