import { Module } from '@nestjs/common';
import { AuthCommandHandlers } from './command/handler';
import { AuthController } from './controller/auth.controller';
import { SessionGuard } from './guards/session.guard';
import { APP_GUARD } from '@nestjs/core';

@Module({
  controllers: [AuthController],
  providers: [
    ...AuthCommandHandlers,
    { provide: APP_GUARD, useClass: SessionGuard },
  ],
})
export class AuthModule {}
