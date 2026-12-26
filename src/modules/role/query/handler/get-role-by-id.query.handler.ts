import { Logger, NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import { handleError } from 'src/database/helpers/handle-error';
import { PrismaService } from 'src/database/prisma.service';
import { Role } from 'src/generated/prisma/client';
import { GetRoleByIdQuery } from '../impl/get-role-by-id.query';

@QueryHandler(GetRoleByIdQuery)
export class GetRoleByIdHandler implements IQueryHandler<GetRoleByIdQuery> {
  private readonly logger = new Logger(GetRoleByIdHandler.name);

  constructor(private readonly prismaService: PrismaService) {}

  async execute(query: GetRoleByIdQuery): Promise<ResponseDto<Role>> {
    try {
      return await this.findRole(query);
    } catch (error) {
      handleError(error, this.logger, 'Error al consultar el rol');
    }
  }

  private async findRole({
    roleId,
  }: GetRoleByIdQuery): Promise<ResponseDto<Role>> {
    const role = await this.prismaService.role.findUnique({
      where: { id: roleId },
    });
    if (!role) throw new NotFoundException('El rol no existe');

    this.logger.log(`Rol ${role.id} consultado`);
    return {
      statusCode: 200,
      message: 'Rol obtenido correctamente',
      data: role,
    };
  }
}
