import { ICommand } from '@nestjs/cqrs';
import { LoginDto } from '../../domain/dtos/login.dto';

export class LoginCommand implements ICommand {
  constructor(
    public readonly data: LoginDto,
    public readonly ip: string,
  ) {}
}
