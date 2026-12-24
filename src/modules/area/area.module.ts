import { Module } from '@nestjs/common';
import { AreaCommandHandlers } from './command/handler';
import { AreaController } from './controller/area.controller';
import { AreaQueryHandlers } from './query/handler';

@Module({
  controllers: [AreaController],
  providers: [...AreaCommandHandlers, ...AreaQueryHandlers],
})
export class AreaModule {}
