import { ArgumentsHost, Catch, ExceptionFilter, Logger } from '@nestjs/common';
import type { Response } from 'express';
import { Prisma } from '../../generated/prisma/client';

const errors: Record<string, [number, string]> = {
  P2002: [409, 'Ya existe un registro con esos datos'],
  P2003: [409, 'El registro está relacionado con otros datos'],
  P2025: [404, 'El registro no existe'],
};

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(PrismaExceptionFilter.name);
  catch(error: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const [statusCode, message] = errors[error.code] ?? [
      500,
      'Error interno del servidor',
    ];
    this.logger.warn(`Prisma ${error.code} -> ${statusCode}`);
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(statusCode)
      .json({ statusCode, message });
  }
}
