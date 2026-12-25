import { ICommand } from '@nestjs/cqrs';
import { UpdateAreaDto } from '../../domain';

export class UpdateAreaCommand implements ICommand {
  constructor(
    public readonly areaId: string,
    public readonly data: UpdateAreaDto,
  ) {}
}
