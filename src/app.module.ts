import { Module } from '@nestjs/common';
import { HealthModule } from './health/health.module';
import { CqrsModule } from '@nestjs/cqrs';
import { envValidationSchema } from './config/envs';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PrismaModule } from './database/prisma.module';
import { RoleModule } from './modules/role/role.module';
import { AreaModule } from './modules/area/area.module';
import { UserModule } from './modules/user/user.module';
import { AuthModule } from './modules/auth/auth.module';
import { StorageModule } from './storage/storage.module';
import { FileModule } from './modules/file/file.module';
import { AuditModule } from './modules/audit/audit.module';
import { LoggerModule } from 'nestjs-pino';
import { loggerConfig } from './config/logger.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
    }),
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: loggerConfig,
    }),
    PrismaModule,
    CqrsModule.forRoot(),
    HealthModule,
    RoleModule,
    AreaModule,
    UserModule,
    AuthModule,
    FileModule,
    StorageModule,
    AuditModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
