import { Module } from "@nestjs/common";
import { AnalyzeController } from "./analyze.controller";
import { AnalyzeService } from "./analyze.service";
import { GitHubModule } from "../github/github.module";
import { CacheModule } from "../cache/cache.module";
import { RateLimitModule } from "../ratelimit/ratelimit.module";

@Module({
  imports: [GitHubModule, CacheModule, RateLimitModule],
  controllers: [AnalyzeController],
  providers: [AnalyzeService],
  exports: [AnalyzeService],
})
export class AnalyzeModule {}
