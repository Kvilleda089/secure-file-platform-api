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
import { RequirePermission } from 'src/modules/auth/decorators/require-permission.decorator';
import { Permission } from 'src/common/permissions/permissions.policy';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import type { AuthUser } from 'src/modules/auth/domain';

@RequirePermission(Permission.MANAGE_USERS)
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
    @CurrentUser() actor: AuthUser,
  ) {
    return this.commandBus.execute(new UpdateUserCommand(id, data, actor.id));
  }
}
