import { ICommand } from '@nestjs/cqrs';
import type { AuthUser } from 'src/modules/auth/domain/interface/auth-user';

export class DeleteFileCommand implements ICommand {
  constructor(
    public readonly fileId: string,
    public readonly user: AuthUser,
    public readonly ip: string,
  ) {}
}
