import { Logger, NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import { handleError } from 'src/database/helpers/handle-error';
import { PrismaService } from 'src/database/prisma.service';
import { userSelect, UserResponse } from 'src/database/select/user.select';
import { GetUserByIdQuery } from '../impl/get-user-by-id.query';

@QueryHandler(GetUserByIdQuery)
export class GetUserByIdHandler implements IQueryHandler<GetUserByIdQuery> {
  private readonly logger = new Logger(GetUserByIdHandler.name);

  constructor(private readonly prismaService: PrismaService) {}

  async execute(query: GetUserByIdQuery): Promise<ResponseDto<UserResponse>> {
    try {
      return await this.findUser(query);
    } catch (error) {
      handleError(error, this.logger, 'Error al consultar el usuario');
    }
  }

  private async findUser({
    userId,
  }: GetUserByIdQuery): Promise<ResponseDto<UserResponse>> {
    const user = await this.prismaService.user.findUnique({
      where: { id: userId },
      select: userSelect,
    });
    if (!user) throw new NotFoundException('El usuario no existe');

    this.logger.log(`Usuario ${user.id} consultado`);
    return {
      statusCode: 200,
      message: 'Usuario obtenido correctamente',
      data: user,
    };
  }
}
