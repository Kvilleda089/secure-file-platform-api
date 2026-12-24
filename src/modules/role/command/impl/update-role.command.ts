import { ICommand } from '@nestjs/cqrs';
import { UpdateRoleDto } from '../../domain';

export class UpdateRoleCommand implements ICommand {
  constructor(
    public readonly roleId: number,
    public readonly data: UpdateRoleDto,
  ) {}
}
