import type { Prisma } from '../../generated/prisma/client';
import type { AuthUser } from '../../modules/auth/domain/interface/auth-user';
import { ADMIN_LEVEL } from './permissions.policy';

export function visibleAuditFilter(user: AuthUser): Prisma.AuditLogWhereInput {
  const { id, managedAreaIds, role } = user;
  if (role.hierarchyLevel >= ADMIN_LEVEL) return {};

  // Gerencia: lo propio y lo de los usuarios de sus áreas
  return {
    OR: [{ actorUserId: id }, { actorAreaId: { in: managedAreaIds } }],
  };
}
