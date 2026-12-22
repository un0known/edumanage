import { Global, Module } from '@nestjs/common';
import { RedisService } from './redis.service.js';

// @Global means any module can inject RedisService
// without importing RedisModule again.
@Global()
@Module({
  providers: [RedisService],
  exports: [RedisService],
})
export class RedisModule {}