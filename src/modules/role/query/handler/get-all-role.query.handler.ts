import { Logger } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import { buildPaginationResponse } from 'src/common/utils/pagination-response.helper';
import { handleError } from 'src/database/helpers/handle-error';
import { PrismaService } from 'src/database/prisma.service';
import { Role } from 'src/generated/prisma/client';
import { GetAllRoleQuery } from '../impl/get-all-role.query';

@QueryHandler(GetAllRoleQuery)
export class GetAllRoleHandler implements IQueryHandler<GetAllRoleQuery> {
  private readonly logger = new Logger(GetAllRoleHandler.name);

  constructor(private readonly prismaService: PrismaService) {}

  async execute(query: GetAllRoleQuery): Promise<ResponseDto<Role[]>> {
    try {
      return await this.findPage(query);
    } catch (error) {
      handleError(error, this.logger, 'Error al consultar los roles');
    }
  }

  private async findPage({
    paginationDto,
  }: GetAllRoleQuery): Promise<ResponseDto<Role[]>> {
    const { page = 1, limit = 10 } = paginationDto;
    const totalRecords = await this.prismaService.role.count();
    const roles = await this.prismaService.role.findMany({
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { id: 'asc' },
    });

    this.logger.log(`Roles consultados: ${totalRecords}`);
    return buildPaginationResponse(roles, { page, limit, totalRecords });
  }
}
