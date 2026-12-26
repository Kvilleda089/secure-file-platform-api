import { Controller, Get, Logger } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  HealthIndicatorResult,
  HealthIndicatorService,
} from '@nestjs/terminus';
import { setTimeout } from 'node:timers/promises';
import { PrismaService } from 'src/database/prisma.service';
import { StorageService } from 'src/storage/storage.service';
import { Public } from '../modules/auth/decorators/public.decorator';

const TIMEOUT_MS = 3000;

@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(
    private readonly health: HealthCheckService,
    private readonly indicator: HealthIndicatorService,
    private readonly prismaService: PrismaService,
    private readonly storageService: StorageService,
  ) {}

  @Public()
  @Get()
  @HealthCheck()
  check() {
    return this.health.check([
      () =>
        this.probe('database', () => this.prismaService.$queryRaw`SELECT 1`),
      () => this.probe('storage', () => this.storageService.verifyAccess()),
    ]);
  }

  private async probe(
    name: string,
    action: () => PromiseLike<unknown>,
  ): Promise<HealthIndicatorResult> {
    const indicator = this.indicator.check(name);
    const expired = setTimeout(TIMEOUT_MS, null, { ref: false }).then(() => {
      throw new Error('Tiempo de espera agotado');
    });

    try {
      await Promise.race([action(), expired]);
      return indicator.up();
    } catch (error) {
      this.logger.error(`Fallo en ${name}: ${String(error)}`);
      return indicator.down();
    }
  }
}
