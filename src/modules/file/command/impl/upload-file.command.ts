import { ICommand } from '@nestjs/cqrs';
import type { AuthUser } from 'src/modules/auth/domain/interface/auth-user';
import { UploadFileDto } from '../../domain/dtos/upload-file.dto';

export class UploadFileCommand implements ICommand {
  constructor(
    public readonly data: UploadFileDto,
    public readonly user: AuthUser,
    public readonly ip: string,
  ) {}
}
