import { Logger } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ResponseDto } from 'src/common/dto';
import { visibleAuditFilter } from 'src/common/permissions/audit-access.policy';
import { buildPaginationResponse } from 'src/common/utils/pagination-response.helper';
import { handleError } from 'src/database/helpers/handle-error';
import { PrismaService } from 'src/database/prisma.service';
import { auditLogSelect } from 'src/database/select/audit-log.select';
import { AuditLogResponse } from '../../domain/interface/audit-log-response.interface';
import { GetAuditLogsQuery } from '../impl/get-audit-logs.query';

@QueryHandler(GetAuditLogsQuery)
export class GetAuditLogsHandler implements IQueryHandler<GetAuditLogsQuery> {
  private readonly logger = new Logger(GetAuditLogsHandler.name);

  constructor(private readonly prismaService: PrismaService) {}

  async execute(
    query: GetAuditLogsQuery,
  ): Promise<ResponseDto<AuditLogResponse[]>> {
    try {
      this.logger.log(
        `Historial consultado por ${query.user.id}  acción: ${query.filters.action ?? 'todas'}`,
      );
      return await this.findPage(query);
    } catch (error) {
      this.logger.error(`Error al consultar historial: ${error}`);
      handleError(error, this.logger, 'Error al consultar el historial');
    }
  }

  private async findPage({
    filters,
    user,
  }: GetAuditLogsQuery): Promise<ResponseDto<AuditLogResponse[]>> {
    const { page = 1, limit = 10, action } = filters;
    const where = { action, AND: [visibleAuditFilter(user)] };

    const totalRecords = await this.prismaService.auditLog.count({ where });
    const logs = await this.prismaService.auditLog.findMany({
      where,
      select: auditLogSelect,
      orderBy: { id: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    });
    const data = logs.map((log) => ({ ...log, id: log.id.toString() }));

    return buildPaginationResponse(data, { page, limit, totalRecords });
  }
}
