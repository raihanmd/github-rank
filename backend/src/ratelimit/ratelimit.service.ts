import { Injectable, OnModuleDestroy, Inject } from "@nestjs/common";
import Redis from "ioredis";

export const REDIS_CLIENT = "RATELIMIT_REDIS_CLIENT";

@Injectable()
export class RateLimitService implements OnModuleDestroy {
  private readonly redis: Redis;
  private readonly maxRequests: number;
  private readonly windowSeconds = 3600;

  constructor(@Inject(REDIS_CLIENT) redisClient?: Redis) {
    if (redisClient) {
      this.redis = redisClient;
    } else {
      const redisUrl = process.env.REDIS_URL;
      if (!redisUrl) {
        throw new Error("REDIS_URL environment variable is not set");
      }
      this.redis = new Redis(redisUrl);
    }

    this.maxRequests = parseInt(process.env.RATE_LIMIT_MAX_PER_IP || "10", 10);
  }

  async onModuleDestroy() {
    await this.redis.quit();
  }

  getRateLimitKey(ip: string, username: string): string {
    return `ratelimit:${ip}:${username}`;
  }

  async isAllowed(ip: string, username: string): Promise<boolean> {
    const key = this.getRateLimitKey(ip, username);
    
    const current = await this.redis.incr(key);
    
    if (current === 1) {
      await this.redis.expire(key, this.windowSeconds);
    }
    
    return current <= this.maxRequests;
  }

  async getRemainingRequests(ip: string, username: string): Promise<number> {
    const key = this.getRateLimitKey(ip, username);
    const current = await this.redis.get(key);
    const count = current ? parseInt(current, 10) : 0;
    return Math.max(0, this.maxRequests - count);
  }

  async getResetTime(ip: string, username: string): Promise<number> {
    const key = this.getRateLimitKey(ip, username);
    const ttl = await this.redis.ttl(key);
    return ttl > 0 ? Date.now() + ttl * 1000 : 0;
  }
}