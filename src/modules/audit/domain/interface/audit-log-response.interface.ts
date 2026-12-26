import type { AuditLogRecord } from 'src/database/select/audit-log.select';

export type AuditLogResponse = Omit<AuditLogRecord, 'id'> & { id: string };
