import { Logger } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import { handleError } from 'src/database/helpers/handle-error';
import { PrismaService } from 'src/database/prisma.service';
import { Area } from 'src/generated/prisma/client';
import { UpdateAreaCommand } from '../impl/update-area.command';

@CommandHandler(UpdateAreaCommand)
export class UpdateAreaHandler implements ICommandHandler<UpdateAreaCommand> {
  private readonly logger = new Logger(UpdateAreaHandler.name);

  constructor(private readonly prismaService: PrismaService) {}

  async execute(command: UpdateAreaCommand): Promise<ResponseDto<Area>> {
    try {
      return await this.updateArea(command);
    } catch (error) {
      handleError(error, this.logger, 'Error al actualizar el área');
    }
  }

  private async updateArea({
    areaId,
    data,
  }: UpdateAreaCommand): Promise<ResponseDto<Area>> {
    const area = await this.prismaService.area.update({
      where: { id: areaId },
      data,
    });
    this.logger.log(`Área ${area.id} actualizada`);
    return {
      statusCode: 200,
      message: 'Área actualizada correctamente',
      data: area,
    };
  }
}
