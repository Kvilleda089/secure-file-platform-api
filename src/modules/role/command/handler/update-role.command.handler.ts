import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import { PrismaService } from 'src/database/prisma.service';
import { Role } from 'src/generated/prisma/client';
import { UpdateRoleCommand } from '../impl/update-role.command';

@CommandHandler(UpdateRoleCommand)
export class UpdateRoleHandler implements ICommandHandler<UpdateRoleCommand> {
  constructor(private readonly prismaService: PrismaService) {}

  async execute({
    roleId,
    data,
  }: UpdateRoleCommand): Promise<ResponseDto<Role>> {
    const role = await this.prismaService.role.update({
      where: { id: roleId },
      data,
    });
    return {
      statusCode: 200,
      message: 'Rol actualizado correctamente',
      data: role,
    };
  }
}
