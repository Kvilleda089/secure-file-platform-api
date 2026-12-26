import type { AuthUser } from 'src/modules/auth/domain/auth-user';

export interface AuditActor {
  user: AuthUser;
  ip: string;
}
