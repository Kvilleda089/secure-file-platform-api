import { IQuery } from '@nestjs/cqrs';

export class GetAreaByIdQuery implements IQuery {
  constructor(public readonly areaId: string) {}
}
