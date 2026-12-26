import {
  HttpException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { Prisma } from 'src/generated/prisma/client';

export function handleError(
  error: unknown,
  logger: Logger,
  message: string,
): never {
  if (
    error instanceof HttpException ||
    error instanceof Prisma.PrismaClientKnownRequestError
  ) {
    logger.warn(`${message}: ${error.message}`);
    throw error;
  }

  logger.error(message, error instanceof Error ? error.stack : String(error));
  throw new InternalServerErrorException(message);
}
