import { Prisma } from 'src/generated/prisma/client';

export const auditLogSelect = {
  id: true,
  createdAt: true,
  action: true,
  actorUserId: true,
  actorEmail: true,
  fileId: true,
  fileName: true,
  ipAddress: true,
  detail: true,
} satisfies Prisma.AuditLogSelect;

export type AuditLogRecord = Prisma.AuditLogGetPayload<{
  select: typeof auditLogSelect;
}>;
