import type { AuthUser } from '../../modules/auth/domain/interface/auth-user';
import { visibleAuditFilter } from '../permissions/audit-access.policy';
import {
  deletableFilesFilter,
  visibleFilesFilter,
} from '../permissions/file-access.policy';
import { hasPermission, Permission } from '../permissions/permissions.policy';

const buildUser = (
  hierarchyLevel: number,
  areaId: string | null = null,
  managedAreaIds: string[] = [],
): AuthUser => ({
  id: 'yo',
  firstName: 'Usuario',
  lastName: 'Prueba',
  email: 'usuario@example.com',
  areaId,
  managedAreaIds,
  role: { code: 'ROL', hierarchyLevel },
});

const standard = buildUser(1, 'finanzas');
const head = buildUser(2, 'finanzas');
const manager = buildUser(3, null, ['finanzas']);
const admin = buildUser(4);

const own = { uploadedById: 'yo' };
const lowerLevelsOf = (level: number) => ({
  areaId: 'finanzas',
  uploadedBy: { role: { hierarchyLevel: { lt: level } } },
});

describe('Permisos de administración', () => {
  const adminOnly = [
    Permission.MANAGE_USERS,
    Permission.MANAGE_AREAS,
    Permission.MANAGE_ROLES,
  ];

  it.each(adminOnly)('solo el administrador tiene %s', (permission) => {
    expect([1, 2, 3].some((l) => hasPermission(l, permission))).toBe(false);
    expect(hasPermission(4, permission)).toBe(true);
  });

  it('el historial es solo para gerente y administrador', () => {
    const result = [1, 2, 3, 4].map((level) =>
      hasPermission(level, Permission.READ_AUDIT),
    );

    expect(result).toEqual([false, false, true, true]);
  });
});

describe('Ver y descargar archivos', () => {
  it('el estándar no ve archivos de su mismo nivel', () => {
    expect(visibleFilesFilter(standard)).toEqual({
      OR: [own, lowerLevelsOf(1)],
    });
  });

  it('el jefe ve lo propio y lo de niveles menores de su área', () => {
    expect(visibleFilesFilter(head)).toEqual({
      OR: [own, lowerLevelsOf(2)],
    });
  });

  it('el gerente ve lo propio y todo lo de sus áreas', () => {
    expect(visibleFilesFilter(manager)).toEqual({
      OR: [own, { areaId: { in: ['finanzas'] } }],
    });
  });

  it('el administrador ve todo', () => {
    expect(visibleFilesFilter(admin)).toEqual({});
  });
});

describe('Eliminar archivos', () => {
  it.each([standard, head])('nivel menor a gerente: solo lo propio', (user) => {
    expect(deletableFilesFilter(user)).toEqual({ OR: [own] });
  });

  it('el gerente elimina lo propio y lo de sus áreas', () => {
    expect(deletableFilesFilter(manager)).toEqual({
      OR: [own, { areaId: { in: ['finanzas'] } }],
    });
  });

  it('el administrador elimina todo', () => {
    expect(deletableFilesFilter(admin)).toEqual({});
  });
});

describe('Consultar historial', () => {
  it('el gerente ve lo propio y lo de sus áreas', () => {
    expect(visibleAuditFilter(manager)).toEqual({
      OR: [{ actorUserId: 'yo' }, { actorAreaId: { in: ['finanzas'] } }],
    });
  });

  it('el administrador ve todo', () => {
    expect(visibleAuditFilter(admin)).toEqual({});
  });
});
