import { Module, Global } from "@nestjs/common";
import { RateLimitService, REDIS_CLIENT } from "./ratelimit.service.js";
import Redis from "ioredis";

@Global()
@Module({
  providers: [
    RateLimitService,
    {
      provide: REDIS_CLIENT,
      useFactory: () => {
        const redisUrl = process.env.REDIS_URL;
        if (!redisUrl) {
          throw new Error("REDIS_URL environment variable is not set");
        }
        return new Redis(redisUrl);
      },
    },
  ],
  exports: [RateLimitService],
})
export class RateLimitModule {}