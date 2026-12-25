import { ICommand } from '@nestjs/cqrs';
import { CreateUserDto } from '../../domain';

export class CreateUserCommand implements ICommand {
  constructor(public readonly data: CreateUserDto) {}
}
