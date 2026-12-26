import { Module } from '@nestjs/common';
import { FileCommandHandlers } from './command/handler';
import { FileController } from './controller/file.controller';

@Module({
  controllers: [FileController],
  providers: [...FileCommandHandlers],
})
export class FileModule {}
