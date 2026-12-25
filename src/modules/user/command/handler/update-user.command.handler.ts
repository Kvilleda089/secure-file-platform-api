import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import { PrismaService } from 'src/database/prisma.service';
import { UserResponse, userSelect } from 'src/database/select/user.select';
import { validateAssignment } from '../../domain/helpers/assignment.helper';
import { UpdateUserCommand } from '../impl/update-user.command';

@CommandHandler(UpdateUserCommand)
export class UpdateUserHandler implements ICommandHandler<UpdateUserCommand> {
  constructor(private readonly prismaService: PrismaService) {}

  async execute({
    userId,
    data,
  }: UpdateUserCommand): Promise<ResponseDto<UserResponse>> {
    const { roleId, areaId, managedAreaIds, ...userData } = data;

    const current = await this.prismaService.user.findUnique({
      where: { id: userId },
      include: { managedAreas: true },
    });
    if (!current) throw new NotFoundException('El usuario no existe');

    const changesAssignment =
      roleId !== undefined ||
      areaId !== undefined ||
      managedAreaIds !== undefined;
    let assignment = {};

    if (changesAssignment) {
      const role = await this.prismaService.role.findUnique({
        where: { id: roleId ?? current.roleId },
      });
      if (!role) throw new BadRequestException('El rol no existe');

      const newAreaId =
        areaId !== undefined
          ? areaId
          : role.requiresArea
            ? current.areaId
            : null;
      const newManagedIds =
        managedAreaIds ??
        (role.managesAreas ? current.managedAreas.map((m) => m.areaId) : []);
      validateAssignment(role, newAreaId, newManagedIds);

      const areaIds = [
        ...new Set([...newManagedIds, ...(newAreaId ? [newAreaId] : [])]),
      ];
      const activeAreas = await this.prismaService.area.count({
        where: { id: { in: areaIds }, isActive: true },
      });
      if (activeAreas !== areaIds.length)
        throw new BadRequestException('Alguna área no existe o está inactiva');

      assignment = {
        roleId: role.id,
        areaId: newAreaId,
        managedAreas: {
          deleteMany: {},
          create: newManagedIds.map((id) => ({ areaId: id })),
        },
      };
    }

    const user = await this.prismaService.user.update({
      where: { id: userId },
      data: { ...userData, ...assignment },
      select: userSelect,
    });

    return {
      statusCode: 200,
      message: 'Usuario actualizado correctamente',
      data: user,
    };
  }
}
