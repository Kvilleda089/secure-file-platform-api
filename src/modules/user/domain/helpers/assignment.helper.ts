import { BadRequestException } from '@nestjs/common';
import { Role } from 'src/generated/prisma/client';

export function validateAssignment(
  role: Role,
  areaId: string | null,
  managedAreaIds: string[],
): void {
  if (role.requiresArea !== !!areaId) {
    throw new BadRequestException(
      role.requiresArea
        ? 'Este rol requiere un área'
        : 'Este rol no pertenece a un área',
    );
  }

  if (role.managesAreas !== managedAreaIds.length > 0) {
    throw new BadRequestException(
      role.managesAreas
        ? 'Este rol debe gestionar al menos un área'
        : 'Este rol no gestiona áreas',
    );
  }
}
