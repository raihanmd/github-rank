import { Module, Global } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { CacheService, REDIS_CLIENT } from "./cache.service";
import Redis from "ioredis";

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    CacheService,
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
  exports: [CacheService],
})
export class CacheModule {}
