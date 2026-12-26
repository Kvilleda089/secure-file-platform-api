import { Logger } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import { handleError } from 'src/database/helpers/handle-error';
import { PrismaService } from 'src/database/prisma.service';
import { Area } from 'src/generated/prisma/client';
import { CreateAreaCommand } from '../impl/create-area.command';

@CommandHandler(CreateAreaCommand)
export class CreateAreaHandler implements ICommandHandler<CreateAreaCommand> {
  private readonly logger = new Logger(CreateAreaHandler.name);

  constructor(private readonly prismaService: PrismaService) {}

  async execute(command: CreateAreaCommand): Promise<ResponseDto<Area>> {
    try {
      return await this.createArea(command);
    } catch (error) {
      handleError(error, this.logger, 'Error al crear el área');
    }
  }

  private async createArea({
    data,
  }: CreateAreaCommand): Promise<ResponseDto<Area>> {
    const area = await this.prismaService.area.create({ data });
    this.logger.log(`Área ${area.id} creada`);
    return {
      statusCode: 201,
      message: 'Área creada correctamente',
      data: area,
    };
  }
}
