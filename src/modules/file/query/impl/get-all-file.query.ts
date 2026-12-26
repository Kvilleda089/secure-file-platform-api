import { IQuery } from '@nestjs/cqrs';
import type { AuthUser } from 'src/modules/auth/domain/interface/auth-user';
import { GetFilesDto } from '../../domain/dtos/get-files.dto';

export class GetAllFileQuery implements IQuery {
  constructor(
    public readonly filters: GetFilesDto,
    public readonly user: AuthUser,
  ) {}
}
