import { ICommand } from '@nestjs/cqrs';
import { CreateAreaDto } from '../../domain';

export class CreateAreaCommand implements ICommand {
  constructor(public readonly data: CreateAreaDto) {}
}
