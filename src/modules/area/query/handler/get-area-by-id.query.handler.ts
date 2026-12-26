import { Logger, NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import { handleError } from 'src/database/helpers/handle-error';
import { PrismaService } from 'src/database/prisma.service';
import { Area } from 'src/generated/prisma/client';
import { GetAreaByIdQuery } from '../impl/get-area-by-id.query';

@QueryHandler(GetAreaByIdQuery)
export class GetAreaByIdHandler implements IQueryHandler<GetAreaByIdQuery> {
  private readonly logger = new Logger(GetAreaByIdHandler.name);

  constructor(private readonly prismaService: PrismaService) {}

  async execute(query: GetAreaByIdQuery): Promise<ResponseDto<Area>> {
    try {
      return await this.findArea(query);
    } catch (error) {
      handleError(error, this.logger, 'Error al consultar el área');
    }
  }

  private async findArea({
    areaId,
  }: GetAreaByIdQuery): Promise<ResponseDto<Area>> {
    const area = await this.prismaService.area.findUnique({
      where: { id: areaId },
    });
    if (!area) throw new NotFoundException('El área no existe');

    this.logger.log(`Área ${area.id} consultada`);
    return {
      statusCode: 200,
      message: 'Área obtenida correctamente',
      data: area,
    };
  }
}
