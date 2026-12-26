import { IQuery } from '@nestjs/cqrs';
import type { AuthUser } from 'src/modules/auth/domain/interface/auth-user';
import { GetAuditLogsDto } from '../../domain/dtos/get-audit-logs.dto';

export class GetAuditLogsQuery implements IQuery {
  constructor(
    public readonly filters: GetAuditLogsDto,
    public readonly user: AuthUser,
  ) {}
}
