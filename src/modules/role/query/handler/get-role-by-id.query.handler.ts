import { NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import { PrismaService } from 'src/database/prisma.service';
import { Role } from 'src/generated/prisma/client';
import { GetRoleByIdQuery } from '../impl/get-role-by-id.query';

@QueryHandler(GetRoleByIdQuery)
export class GetRoleByIdHandler implements IQueryHandler<GetRoleByIdQuery> {
  constructor(private readonly prismaService: PrismaService) {}

  async execute({ roleId }: GetRoleByIdQuery): Promise<ResponseDto<Role>> {
    const role = await this.prismaService.role.findUnique({
      where: { id: roleId },
    });
    if (!role) throw new NotFoundException('El rol no existe');

    return {
      statusCode: 200,
      message: 'Rol obtenido correctamente',
      data: role,
    };
  }
}
