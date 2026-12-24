import { NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import { PrismaService } from 'src/database/prisma.service';
import { GetUserByIdQuery } from '../impl/get-user-by-id.query';
import { userSelect, UserResponse } from 'src/database/select/user.select';

@QueryHandler(GetUserByIdQuery)
export class GetUserByIdHandler implements IQueryHandler<GetUserByIdQuery> {
  constructor(private readonly prismaService: PrismaService) {}

  async execute({
    userId,
  }: GetUserByIdQuery): Promise<ResponseDto<UserResponse>> {
    const user = await this.prismaService.user.findUnique({
      where: { id: userId },
      select: userSelect,
    });
    if (!user) throw new NotFoundException('El usuario no existe');

    return {
      statusCode: 200,
      message: 'Usuario obtenido correctamente',
      data: user,
    };
  }
}
