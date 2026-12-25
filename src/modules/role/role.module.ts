import { Module } from '@nestjs/common';
import { RoleCommandHandlers } from './command/handler';
import { RoleQueryHandlers } from './query/handler';
import { RoleController } from './controllers/role.controller';

@Module({
  controllers: [RoleController],
  providers: [...RoleCommandHandlers, ...RoleQueryHandlers],
})
export class RoleModule {}
