import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { HealthModule } from './health/health.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { CoursesModule } from './courses/courses.module.js';
import { BatchesModule } from './batches/batches.module.js';
import { AttendanceModule } from './attendance/attendance.module.js';
import { RedisModule } from './redis/redis.module.js';
import { InstituteController } from './institute/institute.controller.js';
import { InstituteService } from './institute/institute.service.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({isGlobal: true}),
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'backend',
    }),
    HealthModule,
    PrismaModule,
    AuthModule,
    UsersModule,
    CoursesModule,
    BatchesModule,
    AttendanceModule,
    RedisModule,
  ],
  controllers: [AppController, InstituteController],
  providers: [AppService, InstituteService],
})
export class AppModule {}
