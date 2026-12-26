import { IQuery } from '@nestjs/cqrs';
import type { AuthUser } from 'src/modules/auth/domain/interface/auth-user';

export class GetFileContentQuery implements IQuery {
  constructor(
    public readonly fileId: string,
    public readonly user: AuthUser,
    public readonly ip: string,
  ) {}
}
