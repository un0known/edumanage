import { Controller, Get, Query } from '@nestjs/common';
import { RedisService } from './redis.service.js';


@Controller('redis-test')
export class RedisTestController {
  constructor(private readonly redis: RedisService) { }

  // GET /api/redis-test  ->  { reply: "PONG" }
  @Get()
  async test() {
    return { reply: await this.redis.ping() };
  }

  // GET /api/redis-test/set?key=name&value=Deepak&seconds=20
  @Get('set')
  async set(
    @Query('key') key: string,
    @Query('value') value: string,
    @Query('seconds') seconds: string,
  ) {
    await this.redis.set(key, value, Number(seconds));
    return { saved: key, expiresInSeconds: Number(seconds) };
  }

  // GET /api/redis-test/get?key=name
  @Get('get')
  async get(@Query('key') key: string) {
    return {
      value: await this.redis.get(key),
      secondsLeft: await this.redis.ttl(key),
    };
  }
}