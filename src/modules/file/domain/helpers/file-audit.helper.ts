import { AuditAction, Prisma } from 'src/generated/prisma/client';
import { AuditActor } from '../interface/audit-actor.interface';
import { AuditFile } from '../interface/audit-file.interface';

export function buildFileAudit(
  { user, ip }: AuditActor,
  action: AuditAction,
  file: AuditFile,
): Prisma.AuditLogUncheckedCreateInput {
  return {
    action,
    actorUserId: user.id,
    actorEmail: user.email,
    actorAreaId: user.areaId,
    fileId: file.id,
    fileName: file.originalName,
    ipAddress: ip,
  };
}
