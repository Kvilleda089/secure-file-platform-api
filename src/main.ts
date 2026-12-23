import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';
import { env } from './config/envs';

async function bootstrap() {
  const logger = new Logger('Secure-File-Platform-API');
  const app = await NestFactory.create(AppModule);

  await app.listen(env.port);
  logger.log(`Secure File Platform API running on port ${env.port}`);
}
void bootstrap();
