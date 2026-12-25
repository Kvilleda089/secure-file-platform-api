import { CreateUserHandler } from './create-user.command.handler';
import { UpdateUserHandler } from './update-user.command.handler';

export const UserCommandHandlers = [CreateUserHandler, UpdateUserHandler];
