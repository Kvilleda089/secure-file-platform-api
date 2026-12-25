import { ICommand } from '@nestjs/cqrs';
import { UpdateUserDto } from '../../domain';

export class UpdateUserCommand implements ICommand {
  constructor(
    public readonly userId: string,
    public readonly data: UpdateUserDto,
    public readonly actorId: string,
  ) {}
}
