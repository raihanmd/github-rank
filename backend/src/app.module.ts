import { Module } from "@nestjs/common";
import { AiModule } from "./ai/ai.module";
import { AnalyzeModule } from "./analyze/analyze.module";
import { CacheModule } from "./cache/cache.module";
import { GitHubModule } from "./github/github.module";
import { RateLimitModule } from "./ratelimit/ratelimit.module";

@Module({
  imports: [
    AiModule,
    AnalyzeModule,
    CacheModule,
    GitHubModule,
    RateLimitModule,
  ],
})
export class AppModule {}
