import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { PaginationDto } from 'src/common/dto';
import { CreateRoleCommand } from '../command/impl/create-role.command';
import { UpdateRoleCommand } from '../command/impl/update-role.command';
import { CreateRoleDto, UpdateRoleDto } from '../domain';
import { GetAllRoleQuery } from '../query/impl/get-all-role.query';
import { GetRoleByIdQuery } from '../query/impl/get-role-by-id.query';
import { RequirePermission } from 'src/modules/auth/decorators/require-permission.decorator';
import { Permission } from 'src/common/permissions/permissions.policy';

@RequirePermission(Permission.MANAGE_ROLES)
@Controller('roles')
export class RoleController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  createRole(@Body() data: CreateRoleDto) {
    return this.commandBus.execute(new CreateRoleCommand(data));
  }

  @Get()
  getAllRole(@Query() paginationDto: PaginationDto) {
    return this.queryBus.execute(new GetAllRoleQuery(paginationDto));
  }

  @Get(':id')
  getRoleById(@Param('id', ParseIntPipe) id: number) {
    return this.queryBus.execute(new GetRoleByIdQuery(id));
  }

  @Patch(':id')
  updateRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateRoleDto,
  ) {
    return this.commandBus.execute(new UpdateRoleCommand(id, data));
  }
}
