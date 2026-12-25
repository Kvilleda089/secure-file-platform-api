import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { PaginationDto } from 'src/common/dto';
import { CreateUserCommand } from '../command/impl/create-user.command';
import { GetAllUserQuery } from '../query/impl/get-all-user.query';
import { GetUserByIdQuery } from '../query/impl/get-user-by-id.query';
import { CreateUserDto, UpdateUserDto } from '../domain';
import { UpdateUserCommand } from '../command/impl/update-user.command';

@Controller('users')
export class UserController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  createUser(@Body() data: CreateUserDto) {
    return this.commandBus.execute(new CreateUserCommand(data));
  }

  @Get()
  getAllUser(@Query() paginationDto: PaginationDto) {
    return this.queryBus.execute(new GetAllUserQuery(paginationDto));
  }

  @Get(':id')
  getUserById(@Param('id', ParseUUIDPipe) id: string) {
    return this.queryBus.execute(new GetUserByIdQuery(id));
  }

  @Patch(':id')
  updateUser(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: UpdateUserDto,
  ) {
    return this.commandBus.execute(new UpdateUserCommand(id, data));
  }
}
