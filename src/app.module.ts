import { Module } from '@nestjs/common';
import { HealthModule } from './health/health.module';
import { CqrsModule } from '@nestjs/cqrs';
import { envValidationSchema } from './config/envs';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './database/prisma.module';
import { RoleModule } from './modules/role/role.module';
import { AreaModule } from './modules/area/area.module';
import { UserModule } from './modules/user/user.module';
import { AuthModule } from './modules/auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
    }),
    PrismaModule,
    CqrsModule.forRoot(),
    HealthModule,
    RoleModule,
    AreaModule,
    UserModule,
    AuthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
