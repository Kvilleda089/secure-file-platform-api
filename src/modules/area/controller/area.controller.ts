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
import { CreateAreaCommand } from '../command/impl/create-area.command';
import { UpdateAreaCommand } from '../command/impl/update-area.command';
import { CreateAreaDto, UpdateAreaDto } from '../domain';
import { GetAllAreaQuery } from '../query/impl/get-all-area.query';
import { GetAreaByIdQuery } from '../query/impl/get-area-by-id.query';
import { Permission } from 'src/common/permissions/permissions.policy';
import { RequirePermission } from '../../auth/decorators/require-permission.decorator';

@RequirePermission(Permission.MANAGE_AREAS)
@Controller('areas')
export class AreaController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  createArea(@Body() data: CreateAreaDto) {
    return this.commandBus.execute(new CreateAreaCommand(data));
  }

  @Get()
  getAllArea(@Query() paginationDto: PaginationDto) {
    return this.queryBus.execute(new GetAllAreaQuery(paginationDto));
  }

  @Get(':id')
  getAreaById(@Param('id', ParseUUIDPipe) id: string) {
    return this.queryBus.execute(new GetAreaByIdQuery(id));
  }

  @Patch(':id')
  updateArea(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: UpdateAreaDto,
  ) {
    return this.commandBus.execute(new UpdateAreaCommand(id, data));
  }
}
