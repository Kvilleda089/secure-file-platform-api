import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AuthRequest } from '../domain/auth-user';

export const CurrentUser = createParamDecorator(
  (_: unknown, context: ExecutionContext) =>
    context.switchToHttp().getRequest<AuthRequest>().user,
);
