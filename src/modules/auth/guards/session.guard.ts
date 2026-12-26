import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from 'src/database/prisma.service';
import { IS_PUBLIC } from '../decorators/public.decorator';
import { AuthRequest } from '../domain/interface/auth-user';
import { hashToken, SESSION_COOKIE } from '../domain/helpers/session.helper';

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prismaService: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthRequest>();
    const cookies = request.cookies as Record<string, string | undefined>;
    const token = cookies[SESSION_COOKIE];
    if (!token) throw new UnauthorizedException('Debes iniciar sesión');

    // Se consulta en cada petición: los cambios aplican de inmediato
    const session = await this.prismaService.session.findFirst({
      where: {
        tokenHash: hashToken(token),
        revokedAt: null,
        expiresAt: { gt: new Date() },
        user: { isActive: true },
      },
      include: { user: { include: { role: true, managedAreas: true } } },
    });
    if (!session) throw new UnauthorizedException('Sesión inválida o vencida');

    const { user } = session;
    request.user = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      areaId: user.areaId,
      role: { code: user.role.code, hierarchyLevel: user.role.hierarchyLevel },
      managedAreaIds: user.managedAreas.map((m) => m.areaId),
    };
    return true;
  }
}
