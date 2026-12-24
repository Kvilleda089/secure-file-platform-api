import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import { PrismaService } from 'src/database/prisma.service';
import { Role } from 'src/generated/prisma/client';
import { CreateRoleCommand } from '../impl/create-role.command';

@CommandHandler(CreateRoleCommand)
export class CreateRoleHandler implements ICommandHandler<CreateRoleCommand> {
  constructor(private readonly prismaService: PrismaService) {}

  async execute({ data }: CreateRoleCommand): Promise<ResponseDto<Role>> {
    const role = await this.prismaService.role.create({ data });

    return {
      statusCode: 201,
      message: 'Rol creado correctamente',
      data: role,
    };
  }
}
