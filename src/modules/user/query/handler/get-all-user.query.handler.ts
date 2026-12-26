import { Logger } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import { buildPaginationResponse } from 'src/common/utils/pagination-response.helper';
import { handleError } from 'src/database/helpers/handle-error';
import { PrismaService } from 'src/database/prisma.service';
import { userSelect, UserResponse } from 'src/database/select/user.select';
import { GetAllUserQuery } from '../impl/get-all-user.query';

@QueryHandler(GetAllUserQuery)
export class GetAllUserHandler implements IQueryHandler<GetAllUserQuery> {
  private readonly logger = new Logger(GetAllUserHandler.name);

  constructor(private readonly prismaService: PrismaService) {}

  async execute(query: GetAllUserQuery): Promise<ResponseDto<UserResponse[]>> {
    try {
      return await this.findPage(query);
    } catch (error) {
      handleError(error, this.logger, 'Error al consultar los usuarios');
    }
  }

  private async findPage({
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

    this.logger.log(`Usuarios consultados: ${totalRecords}`);
    return buildPaginationResponse(users, { page, limit, totalRecords });
  }
}
