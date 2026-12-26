import { Logger } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import { handleError } from 'src/database/helpers/handle-error';
import { PrismaService } from 'src/database/prisma.service';
import { Role } from 'src/generated/prisma/client';
import { CreateRoleCommand } from '../impl/create-role.command';

@CommandHandler(CreateRoleCommand)
export class CreateRoleHandler implements ICommandHandler<CreateRoleCommand> {
  private readonly logger = new Logger(CreateRoleHandler.name);

  constructor(private readonly prismaService: PrismaService) {}

  async execute(command: CreateRoleCommand): Promise<ResponseDto<Role>> {
    try {
      return await this.createRole(command);
    } catch (error) {
      handleError(error, this.logger, 'Error al crear el rol');
    }
  }

  private async createRole({
    data,
  }: CreateRoleCommand): Promise<ResponseDto<Role>> {
    const role = await this.prismaService.role.create({ data });

    this.logger.log(`Rol ${role.id} creado`);
    return {
      statusCode: 201,
      message: 'Rol creado correctamente',
      data: role,
    };
  }
}
