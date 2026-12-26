import type { Prisma } from '../../generated/prisma/client';
import type { AuthUser } from '../../modules/auth/domain/interface/auth-user';
import { ADMIN_LEVEL } from './permissions.policy';

export function visibleFilesFilter(user: AuthUser): Prisma.FileWhereInput {
  const { id, areaId, managedAreaIds, role } = user;
  if (role.hierarchyLevel >= ADMIN_LEVEL) return {};

  // Todos ven sus propios archivos
  const rules: Prisma.FileWhereInput[] = [{ uploadedById: id }];

  // Jefatura: en su área, los de usuarios con un nivel menor
  if (areaId) {
    rules.push({
      areaId,
      uploadedBy: { role: { hierarchyLevel: { lt: role.hierarchyLevel } } },
    });
  }

  // Gerencia: todo lo de las áreas que gestiona
  if (managedAreaIds.length > 0) {
    rules.push({ areaId: { in: managedAreaIds } });
  }

  return { OR: rules };
}

// Eliminación de archivos: Jefe de area solo elimina propio
export function deletableFilesFilter(user: AuthUser): Prisma.FileWhereInput {
  const { id, managedAreaIds, role } = user;
  if (role.hierarchyLevel >= ADMIN_LEVEL) return {};

  const rules: Prisma.FileWhereInput[] = [{ uploadedById: id }];
  if (managedAreaIds.length > 0) rules.push({ areaId: { in: managedAreaIds } });

  return { OR: rules };
}
