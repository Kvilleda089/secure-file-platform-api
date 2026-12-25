export enum Permission {
  MANAGE_USERS = 'users.manage',
  MANAGE_AREAS = 'areas.manage',
  MANAGE_ROLES = 'roles.manage',
  READ_AUDIT = 'audit.read',
}

export const ADMIN_LEVEL = 4;
export const MANAGER_LEVEL = 3;

const MINIMUM_LEVEL: Record<Permission, number> = {
  [Permission.MANAGE_USERS]: ADMIN_LEVEL,
  [Permission.MANAGE_AREAS]: ADMIN_LEVEL,
  [Permission.MANAGE_ROLES]: ADMIN_LEVEL,
  [Permission.READ_AUDIT]: MANAGER_LEVEL,
};

export const hasPermission = (
  hierarchyLevel: number,
  permission: Permission,
): boolean => hierarchyLevel >= MINIMUM_LEVEL[permission];
