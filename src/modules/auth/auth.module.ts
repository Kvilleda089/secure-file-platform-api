import { Module } from '@nestjs/common';
import { AuthCommandHandlers } from './command/handler';
import { AuthController } from './controller/auth.controller';
import { SessionGuard } from './guards/session.guard';
import { APP_GUARD } from '@nestjs/core';
import { PermissionsGuard } from './guards/permissions.guard';

@Module({
  controllers: [AuthController],
  providers: [
    ...AuthCommandHandlers,
    { provide: APP_GUARD, useClass: SessionGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
  ],
})
export class AuthModule {}
