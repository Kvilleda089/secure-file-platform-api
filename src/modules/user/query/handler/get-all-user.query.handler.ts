import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import { buildPaginationResponse } from 'src/common/utils/pagination-response.helper';
import { PrismaService } from 'src/database/prisma.service';
import { GetAllUserQuery } from '../impl/get-all-user.query';
import { userSelect, UserResponse } from 'src/database/select/user.select';

@QueryHandler(GetAllUserQuery)
export class GetAllUserHandler implements IQueryHandler<GetAllUserQuery> {
  constructor(private readonly prismaService: PrismaService) {}

  async execute({
    paginationDto,
  }: GetAllUserQuery): Promise<ResponseDto<UserResponse[]>> {
    const { page = 1, limit = 10 } = paginationDto;
    const totalRecords = await this.prismaService.user.count();
    const users = await this.prismaService.user.findMany({
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { lastName: 'asc' },
      select: userSelect,
    });

    return buildPaginationResponse(users, { page, limit, totalRecords });
  }
}
