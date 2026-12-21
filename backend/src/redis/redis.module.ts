import { Global, Module } from '@nestjs/common';
import { RedisService } from './redis.service.js';
import { RedisTestController } from './redis-test.controller.js';

// @Global means any module can inject RedisService
// without importing RedisModule again.
@Global()
@Module({
  providers: [RedisService],
  controllers: [RedisTestController],
  exports: [RedisService],
})
export class RedisModule {}