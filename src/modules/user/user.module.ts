import { Module } from '@nestjs/common';
import { UserCommandHandlers } from './command/handler';
import { UserController } from './controller/user.controller';
import { UserQueryHandlers } from './query/handler';

@Module({
  controllers: [UserController],
  providers: [...UserCommandHandlers, ...UserQueryHandlers],
})
export class UserModule {}
