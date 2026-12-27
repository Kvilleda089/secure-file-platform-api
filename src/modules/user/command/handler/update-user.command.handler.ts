import {
  BadRequestException,
  ForbiddenException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import { handleError } from 'src/database/helpers/handle-error';
import { PrismaService } from 'src/database/prisma.service';
import { UserResponse, userSelect } from 'src/database/select/user.select';
import { Prisma } from 'src/generated/prisma/client';
import { UpdateUserDto } from '../../domain/dtos/update-user.dto';
import { validateAssignment } from '../../domain/helpers/assignment.helper';
import { UpdateUserCommand } from '../impl/update-user.command';

@CommandHandler(UpdateUserCommand)
export class UpdateUserHandler implements ICommandHandler<UpdateUserCommand> {
  private readonly logger = new Logger(UpdateUserHandler.name);

  constructor(private readonly prismaService: PrismaService) {}

  async execute(
    command: UpdateUserCommand,
  ): Promise<ResponseDto<UserResponse>> {
    try {
      const user = await this.updateUser(command);

      this.logger.log(`Usuario ${user.id} actualizado por ${command.actorId}`);
      return {
        statusCode: 200,
        message: 'Usuario actualizado correctamente',
        data: user,
      };
    } catch (error) {
      handleError(error, this.logger, 'Error al actualizar el usuario');
    }
  }

  private async updateUser(command: UpdateUserCommand): Promise<UserResponse> {
    const current = await this.findUser(command.userId);
    this.assertAllowed(command, current);
    const assignment = await this.buildAssignment(command.data, current);

    return this.saveChanges(command, assignment);
  }

  private async findUser(
    id: string,
  ): Promise<Prisma.UserGetPayload<{ include: { managedAreas: true } }>> {
    const user = await this.prismaService.user.findUnique({
      where: { id },
      include: { managedAreas: true },
    });
    if (!user) throw new NotFoundException('El usuario no existe');
    return user;
  }

  /** El administrador no puede desactivarse ni cambiar su propio rol. */
  private assertAllowed(
    { data, actorId }: UpdateUserCommand,
    current: Prisma.UserGetPayload<{ include: { managedAreas: true } }>,
  ): void {
    const changesRole =
      data.roleId !== undefined && data.roleId !== current.roleId;

    if (current.id === actorId && (data.isActive === false || changesRole)) {
      throw new ForbiddenException(
        'No puedes desactivarte ni cambiar tu propio rol',
      );
    }
  }

  /** Calcula rol y áreas solo si la petición los cambia. */
  private async buildAssignment(
    { roleId, areaId, managedAreaIds }: UpdateUserDto,
    current: Prisma.UserGetPayload<{ include: { managedAreas: true } }>,
  ): Promise<Prisma.UserUncheckedUpdateInput> {
    const changes = [roleId, areaId, managedAreaIds];
    if (changes.every((value) => value === undefined)) return {};

    const role = await this.prismaService.role.findUnique({
      where: { id: roleId ?? current.roleId },
    });
    if (!role) throw new BadRequestException('El rol no existe');

    const keptAreaId = role.requiresArea ? current.areaId : null;
    const newAreaId = areaId !== undefined ? areaId : keptAreaId;
    const keptManaged = role.managesAreas
      ? current.managedAreas.map((m) => m.areaId)
      : [];
    const newManagedIds = managedAreaIds ?? keptManaged;

    validateAssignment(role, newAreaId, newManagedIds);

    // Solo se validan las áreas nuevas, no las que el usuario ya tenía
    const previous = [
      current.areaId,
      ...current.managedAreas.map((m) => m.areaId),
    ];
    const assigned = newAreaId ? [...newManagedIds, newAreaId] : newManagedIds;
    await this.assertActiveAreas(
      assigned.filter((id) => !previous.includes(id)),
    );

    return {
      roleId: role.id,
      areaId: newAreaId,
      managedAreas: {
        deleteMany: {},
        create: newManagedIds.map((id) => ({ areaId: id })),
      },
    };
  }

  private async assertActiveAreas(areaIds: string[]): Promise<void> {
    const unique = [...new Set(areaIds)];
    const active = await this.prismaService.area.count({
      where: { id: { in: unique }, isActive: true },
    });
    if (active !== unique.length) {
      throw new BadRequestException('Alguna área no existe o está inactiva');
    }
  }

  /** Al desactivar, también se cierran sus sesiones. */
  private saveChanges(
    { userId, data }: UpdateUserCommand,
    assignment: Prisma.UserUncheckedUpdateInput,
  ): Promise<UserResponse> {
    const { firstName, lastName, email, isActive } = data;

    return this.prismaService.$transaction(async (tx) => {
      if (isActive === false) {
        await tx.session.updateMany({
          where: { userId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }

      return tx.user.update({
        where: { id: userId },
        data: { firstName, lastName, email, isActive, ...assignment },
        select: userSelect,
      });
    });
  }
}
