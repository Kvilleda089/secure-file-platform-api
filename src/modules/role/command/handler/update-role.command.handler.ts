import { Logger } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import { handleError } from 'src/database/helpers/handle-error';
import { PrismaService } from 'src/database/prisma.service';
import { Role } from 'src/generated/prisma/client';
import { UpdateRoleCommand } from '../impl/update-role.command';

@CommandHandler(UpdateRoleCommand)
export class UpdateRoleHandler implements ICommandHandler<UpdateRoleCommand> {
  private readonly logger = new Logger(UpdateRoleHandler.name);

  constructor(private readonly prismaService: PrismaService) {}

  async execute(command: UpdateRoleCommand): Promise<ResponseDto<Role>> {
    try {
      return await this.updateRole(command);
    } catch (error) {
      handleError(error, this.logger, 'Error al actualizar el rol');
    }
  }

  private async updateRole({
    roleId,
    data,
  }: UpdateRoleCommand): Promise<ResponseDto<Role>> {
    const role = await this.prismaService.role.update({
      where: { id: roleId },
      data,
    });

    this.logger.log(`Rol ${role.id} actualizado`);
    return {
      statusCode: 200,
      message: 'Rol actualizado correctamente',
      data: role,
    };
  }
}
