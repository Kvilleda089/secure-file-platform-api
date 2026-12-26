import { BadRequestException, Logger } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import * as argon2 from 'argon2';
import { ResponseDto } from 'src/common/dto';
import { handleError } from 'src/database/helpers/handle-error';
import { PrismaService } from 'src/database/prisma.service';
import { UserResponse, userSelect } from 'src/database/select/user.select';
import { CreateUserDto } from '../../domain/dtos/create-user.dto';
import { validateAssignment } from '../../domain/helpers/assignment.helper';
import { generateUsername } from '../../domain/helpers/username.helper';
import { CreateUserCommand } from '../impl/create-user.command';

@CommandHandler(CreateUserCommand)
export class CreateUserHandler implements ICommandHandler<CreateUserCommand> {
  private readonly logger = new Logger(CreateUserHandler.name);

  constructor(private readonly prismaService: PrismaService) {}

  async execute({
    data,
  }: CreateUserCommand): Promise<ResponseDto<UserResponse>> {
    try {
      await this.validate(data);
      const user = await this.saveUser(data);

      this.logger.log(`Usuario ${user.id} creado`);
      return {
        statusCode: 201,
        message: 'Usuario creado correctamente',
        data: user,
      };
    } catch (error) {
      handleError(error, this.logger, 'Error al crear el usuario');
    }
  }

  private async validate({
    roleId,
    areaId,
    managedAreaIds = [],
  }: CreateUserDto): Promise<void> {
    const role = await this.prismaService.role.findUnique({
      where: { id: roleId },
    });
    if (!role) throw new BadRequestException('El rol no existe');

    validateAssignment(role, areaId ?? null, managedAreaIds);
    await this.assertActiveAreas(
      areaId ? [...managedAreaIds, areaId] : managedAreaIds,
    );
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

  private async saveUser({
    password,
    managedAreaIds = [],
    ...data
  }: CreateUserDto): Promise<UserResponse> {
    return this.prismaService.user.create({
      data: {
        ...data,
        username: generateUsername(data.firstName, data.lastName),
        passwordHash: await argon2.hash(password),
        managedAreas: { create: managedAreaIds.map((id) => ({ areaId: id })) },
      },
      select: userSelect,
    });
  }
}
