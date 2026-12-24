import { BadRequestException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import * as argon2 from 'argon2';
import { ResponseDto } from 'src/common/dto';
import { PrismaService } from 'src/database/prisma.service';
import { validateAssignment } from '../../domain/helpers/assignment.helper';
import { UserResponse, userSelect } from 'src/database/select/user.select';
import { generateUsername } from '../../domain/helpers/username.helper';
import { CreateUserCommand } from '../impl/create-user.command';

@CommandHandler(CreateUserCommand)
export class CreateUserHandler implements ICommandHandler<CreateUserCommand> {
  constructor(private readonly prismaService: PrismaService) {}

  async execute({
    data,
  }: CreateUserCommand): Promise<ResponseDto<UserResponse>> {
    const { password, areaId, managedAreaIds = [], ...userData } = data;

    const role = await this.prismaService.role.findUnique({
      where: { id: data.roleId },
    });
    if (!role) throw new BadRequestException('El rol no existe');
    validateAssignment(role, areaId ?? null, managedAreaIds);

    const areaIds = [
      ...new Set([...managedAreaIds, ...(areaId ? [areaId] : [])]),
    ];
    const activeAreas = await this.prismaService.area.count({
      where: { id: { in: areaIds }, isActive: true },
    });
    if (activeAreas !== areaIds.length)
      throw new BadRequestException('Alguna área no existe o está inactiva');

    const user = await this.prismaService.user.create({
      data: {
        ...userData,
        areaId,
        username: generateUsername(data.firstName, data.lastName),
        passwordHash: await argon2.hash(password),
        managedAreas: { create: managedAreaIds.map((id) => ({ areaId: id })) },
      },
      select: userSelect,
    });

    return {
      statusCode: 201,
      message: 'Usuario creado correctamente',
      data: user,
    };
  }
}
