import { Module } from '@nestjs/common';
import { FileCommandHandlers } from './command/handler';
import { FileController } from './controller/file.controller';
import { FileQueryHandlers } from './query/handler';

@Module({
  controllers: [FileController],
  providers: [...FileCommandHandlers, ...FileQueryHandlers],
})
export class FileModule {}
