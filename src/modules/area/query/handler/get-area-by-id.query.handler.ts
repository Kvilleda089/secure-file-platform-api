import { NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import { PrismaService } from 'src/database/prisma.service';
import { Area } from 'src/generated/prisma/client';
import { GetAreaByIdQuery } from '../impl/get-area-by-id.query';

@QueryHandler(GetAreaByIdQuery)
export class GetAreaByIdHandler implements IQueryHandler<GetAreaByIdQuery> {
  constructor(private readonly prismaService: PrismaService) {}

  async execute({ areaId }: GetAreaByIdQuery): Promise<ResponseDto<Area>> {
    const area = await this.prismaService.area.findUnique({
      where: { id: areaId },
    });
    if (!area) throw new NotFoundException('El área no existe');

    return {
      statusCode: 200,
      message: 'Área obtenida correctamente',
      data: area,
    };
  }
}
