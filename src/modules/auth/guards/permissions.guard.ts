import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  hasPermission,
  Permission,
} from 'src/common/permissions/permissions.policy';
import { REQUIRED_PERMISSION } from '../decorators/require-permission.decorator';
import { AuthRequest } from '../domain/interface/auth-user';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const permission = this.reflector.getAllAndOverride<Permission>(
      REQUIRED_PERMISSION,
      [context.getHandler(), context.getClass()],
    );
    if (!permission) return true;

    const { user } = context.switchToHttp().getRequest<AuthRequest>();
    if (!user || !hasPermission(user.role.hierarchyLevel, permission)) {
      throw new ForbiddenException('No tienes permiso para esta acción');
    }
    return true;
  }
}
