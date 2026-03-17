import { Injectable, OnModuleDestroy, Inject } from "@nestjs/common";
import { Provider } from "@nestjs/common";
import Redis from "ioredis";
import { AnalysisResult } from "../types/shared";

export const REDIS_CLIENT = "REDIS_CLIENT";

@Injectable()
export class CacheService implements OnModuleDestroy {
  private readonly redis: Redis;
  private readonly TTL_SECONDS = 6 * 60 * 60;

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
  }

  async onModuleDestroy() {
    await this.redis.quit();
  }

  getCacheKey(username: string): string {
    return `analysis:${username}`;
  }

  async get(username: string): Promise<AnalysisResult | null> {
    const key = this.getCacheKey(username);
    const cached = await this.redis.get(key);
    if (!cached) {
      return null;
    }
    return JSON.parse(cached) as AnalysisResult;
  }

  async set(username: string, result: AnalysisResult): Promise<void> {
    const key = this.getCacheKey(username);
    await this.redis.setex(key, this.TTL_SECONDS, JSON.stringify(result));
  }
}
