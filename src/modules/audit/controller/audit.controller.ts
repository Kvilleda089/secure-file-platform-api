import { Controller, Get, Query } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { Permission } from 'src/common/permissions/permissions.policy';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { RequirePermission } from 'src/modules/auth/decorators/require-permission.decorator';
import type { AuthUser } from 'src/modules/auth/domain/interface/auth-user';
import { GetAuditLogsDto } from '../domain/dtos/get-audit-logs.dto';
import { GetAuditLogsQuery } from '../query/impl/get-audit-logs.query';

@Controller('audit-logs')
export class AuditController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get()
  @RequirePermission(Permission.READ_AUDIT)
  getAuditLogs(
    @Query() filters: GetAuditLogsDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.queryBus.execute(new GetAuditLogsQuery(filters, user));
  }
}
