import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import { buildPaginationResponse } from 'src/common/utils/pagination-response.helper';
import { PrismaService } from 'src/database/prisma.service';
import { Role } from 'src/generated/prisma/client';
import { GetAllRoleQuery } from '../impl/get-all-role.query';

@QueryHandler(GetAllRoleQuery)
export class GetAllRoleHandler implements IQueryHandler<GetAllRoleQuery> {
  constructor(private readonly prismaService: PrismaService) {}

  async execute({
    paginationDto,
  }: GetAllRoleQuery): Promise<ResponseDto<Role[]>> {
    const { page = 1, limit = 10 } = paginationDto;
    const totalRecords = await this.prismaService.role.count();
    const roles = await this.prismaService.role.findMany({
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { id: 'asc' },
    });

    return buildPaginationResponse(roles, { page, limit, totalRecords });
  }
}
