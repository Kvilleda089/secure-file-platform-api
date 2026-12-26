import { BadRequestException } from '@nestjs/common';
import { validateAssignment } from '../helpers/assignment.helper';

const role = (requiresArea: boolean, managesAreas: boolean) => ({
  id: 1,
  code: 'ROL',
  name: 'Rol',
  hierarchyLevel: 1,
  requiresArea,
  managesAreas,
});

const withArea = role(true, false);
const manager = role(false, true);
const admin = role(false, false);

describe('validateAssignment', () => {
  it('acepta las asignaciones correctas', () => {
    expect(() => validateAssignment(withArea, 'area', [])).not.toThrow();
    expect(() => validateAssignment(manager, null, ['area'])).not.toThrow();
    expect(() => validateAssignment(admin, null, [])).not.toThrow();
  });

  it.each([
    ['estándar o jefe sin área', withArea, null, []],
    ['estándar o jefe gestionando áreas', withArea, 'area', ['area']],
    ['gerente sin áreas', manager, null, []],
    ['gerente con área propia', manager, 'area', ['area']],
    ['administrador con área', admin, 'area', []],
  ])('rechaza %s', (_case, userRole, areaId, managed) => {
    expect(() => validateAssignment(userRole, areaId, managed)).toThrow(
      BadRequestException,
    );
  });
});
