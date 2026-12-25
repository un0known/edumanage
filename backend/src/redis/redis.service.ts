import { Injectable, OnModuleDestroy, Logger } from '@nestjs/common';
import { Redis } from 'ioredis';


@Injectable()
export class RedisService implements OnModuleDestroy {

  private readonly logger = new Logger(RedisService.name);
  // One shared connection for the whole app.
  // In Docker, REDIS_URL is redis://redis:6379.
  // On your PC without Docker, it falls back to localhost.
  private readonly client = new Redis(
    process.env.REDIS_URL ?? 'redis://localhost:6379',
  );

  // Asks Redis "are you there?". A healthy Redis answers "PONG".
  ping() {
    return this.client.ping();
  }

  // Save a value. "EX" means it expires after `seconds` seconds.
  async set(key: string, value: string, seconds: number) {
    await this.client.set(key, value, 'EX', seconds);
  }

  // Read a value. Returns null if the key does not exist or has expired.
  get(key: string) {
    return this.client.get(key);
  }

  // Seconds left before the key expires (-2 = key does not exist)
  ttl(key: string) {
    return this.client.ttl(key);
  }

  // Cache helper. key = the note's name, seconds = how long to keep it,
  // loader = the function that asks the database when the note is missing.
  async getOrSet<T>(
    key: string,
    seconds: number,
    loader: () => Promise<T>,
  ): Promise<T> {
    // 1. Look on the board
    const cached = await this.client.get(key);
    if (cached !== null) {
      this.logger.log(`HIT  ${key}`); // answered from Redis, no database
      return JSON.parse(cached) as T; // 2. Found: return it, no database
    }

    // 3. Not found: ask the database, pin the answer, return it
    this.logger.log(`MISS ${key}`); // note missing, so we ask the database
    const fresh = await loader();
    await this.client.set(key, JSON.stringify(fresh), 'EX', seconds);
    return fresh;
  }

  // Delete one or more notes
  async del(...keys: string[]) {
    if (keys.length) await this.client.del(...keys);
  }


  // Add 1 to a counter. The timer starts only on the first count (NX),
  // so the counter dies 'seconds' after the first wrong try, not later.
  async incrWithExpiry(key: string, seconds: number) {
    const result = await this.client.multi().incr(key).expire(key, seconds, 'NX').exec();
    return Number(result?.[0]?.[1] ?? 0);
  }

  // Add a name to a list. The list lives as long as its newest member.
  async addToList(listKey: string, member: string, seconds: number) {
    await this.client.multi().sadd(listKey, member).expire(listKey, seconds).exec();
  }

  // Remove one name from a list
  async removeFromList(listKey: string, member: string) {
    await this.client.srem(listKey, member);
  }

  // Delete every note named in the list, then the list itself.
  // Returns how many notes were in it.
  async deleteListAndMembers(listKey: string) {
    const members = await this.client.smembers(listKey);
    if (members.length) await this.client.del(...members);
    await this.client.del(listKey);
    return members.length;
  }

  // Read a value and delete it in one step, so a token can be used only once
  take(key: string) {
    return this.client.getdel(key);
  }

  // Close the connection when the app shuts down
  async onModuleDestroy() {
    await this.client.quit();
  }
}