import { Logger } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import { visibleFilesFilter } from 'src/common/permissions/file-access.policy';
import { buildPaginationResponse } from 'src/common/utils/pagination-response.helper';
import { handleError } from 'src/database/helpers/handle-error';
import { PrismaService } from 'src/database/prisma.service';
import { FileResponse, fileSelect } from 'src/database/select/file.select';
import { Prisma } from 'src/generated/prisma/client';
import { GetAllFileQuery } from '../impl/get-all-file.query';

@QueryHandler(GetAllFileQuery)
export class GetAllFileHandler implements IQueryHandler<GetAllFileQuery> {
  private readonly logger = new Logger(GetAllFileHandler.name);

  constructor(private readonly prismaService: PrismaService) {}

  async execute(query: GetAllFileQuery): Promise<ResponseDto<FileResponse[]>> {
    try {
      return await this.findPage(query);
    } catch (error) {
      handleError(error, this.logger, 'Error al consultar los archivos');
    }
  }

  private async findPage({
    filters,
    user,
  }: GetAllFileQuery): Promise<ResponseDto<FileResponse[]>> {
    const { page = 1, limit = 10, search } = filters;
    this.logger.debug(`Consultando archivos | usuario= ${user.id}`);
    const where = this.buildWhere(visibleFilesFilter(user), search);

    const totalRecords = await this.prismaService.file.count({ where });
    const files = await this.prismaService.file.findMany({
      where,
      select: fileSelect,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    });

    this.logger.log(
      `Archivos consultados | usuario: ${user.id} total encontrados: ${totalRecords}`,
    );

    return buildPaginationResponse(files, { page, limit, totalRecords });
  }

  private buildWhere(
    visibility: Prisma.FileWhereInput,
    search?: string,
  ): Prisma.FileWhereInput {
    return {
      deletedAt: null,
      AND: [visibility],
      originalName: search
        ? { contains: search, mode: 'insensitive' }
        : undefined,
    };
  }
}
