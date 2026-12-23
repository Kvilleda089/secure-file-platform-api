import { Module } from '@nestjs/common';
import { HealthModule } from './health/health.module';
import { envValidationSchema } from './config/envs';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
    }),
    HealthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
