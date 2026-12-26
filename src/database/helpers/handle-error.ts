import {
  HttpException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';

export function handleError(
  error: unknown,
  logger: Logger,
  message: string,
): never {
  if (error instanceof HttpException) {
    logger.warn(`${message}: ${error.message}`);
    throw error;
  }

  logger.error(message, error instanceof Error ? error.stack : String(error));
  throw new InternalServerErrorException(message);
}
