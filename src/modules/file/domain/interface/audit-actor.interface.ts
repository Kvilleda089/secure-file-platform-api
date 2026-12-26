import type { AuthUser } from 'src/modules/auth/domain/interface/auth-user';

export interface AuditActor {
  user: AuthUser;
  ip: string;
}
