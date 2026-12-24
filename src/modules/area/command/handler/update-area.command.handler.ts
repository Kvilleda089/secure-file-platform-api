import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import { PrismaService } from 'src/database/prisma.service';
import { Area } from 'src/generated/prisma/client';
import { UpdateAreaCommand } from '../impl/update-area.command';

@CommandHandler(UpdateAreaCommand)
export class UpdateAreaHandler implements ICommandHandler<UpdateAreaCommand> {
  constructor(private readonly prismaService: PrismaService) {}

  async execute({
    areaId,
    data,
  }: UpdateAreaCommand): Promise<ResponseDto<Area>> {
    const area = await this.prismaService.area.update({
      where: { id: areaId },
      data,
    });
    return {
      statusCode: 200,
      message: 'Área actualizada correctamente',
      data: area,
    };
  }
}
