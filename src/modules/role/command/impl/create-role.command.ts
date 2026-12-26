import { ICommand } from '@nestjs/cqrs';
import { CreateRoleDto } from '../../domain';

export class CreateRoleCommand implements ICommand {
  constructor(public readonly data: CreateRoleDto) {}
}
