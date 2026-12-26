import { Module } from '@nestjs/common';
import { AuditController } from './controller/audit.controller';
import { AuditQueryHandlers } from './query/handler';

@Module({
  controllers: [AuditController],
  providers: [...AuditQueryHandlers],
})
export class AuditModule {}
