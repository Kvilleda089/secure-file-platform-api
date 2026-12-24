import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import { PrismaService } from 'src/database/prisma.service';
import { Area } from 'src/generated/prisma/client';
import { CreateAreaCommand } from '../impl/create-area.command';

@CommandHandler(CreateAreaCommand)
export class CreateAreaHandler implements ICommandHandler<CreateAreaCommand> {
  constructor(private readonly prismaService: PrismaService) {}

  async execute({ data }: CreateAreaCommand): Promise<ResponseDto<Area>> {
    const area = await this.prismaService.area.create({ data });
    return {
      statusCode: 201,
      message: 'Área creada correctamente',
      data: area,
    };
  }
}
