import { Logger } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import { buildPaginationResponse } from 'src/common/utils/pagination-response.helper';
import { handleError } from 'src/database/helpers/handle-error';
import { PrismaService } from 'src/database/prisma.service';
import { Area } from 'src/generated/prisma/client';
import { GetAllAreaQuery } from '../impl/get-all-area.query';

@QueryHandler(GetAllAreaQuery)
export class GetAllAreaHandler implements IQueryHandler<GetAllAreaQuery> {
  private readonly logger = new Logger(GetAllAreaHandler.name);

  constructor(private readonly prismaService: PrismaService) {}

  async execute(query: GetAllAreaQuery): Promise<ResponseDto<Area[]>> {
    try {
      return await this.findPage(query);
    } catch (error) {
      handleError(error, this.logger, 'Error al consultar las áreas');
    }
  }

  private async findPage({
    paginationDto,
  }: GetAllAreaQuery): Promise<ResponseDto<Area[]>> {
    const { page = 1, limit = 10 } = paginationDto;
    const totalRecords = await this.prismaService.area.count();
    const areas = await this.prismaService.area.findMany({
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { name: 'asc' },
    });

    this.logger.log(`Áreas consultadas: ${totalRecords}`);
    return buildPaginationResponse(areas, { page, limit, totalRecords });
  }
}
