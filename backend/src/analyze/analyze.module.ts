import { Module } from "@nestjs/common";
import { AnalyzeController } from "./analyze.controller.js";
import { AnalyzeService } from "./analyze.service.js";
import { GitHubModule } from "../github/github.module.js";
import { CacheModule } from "../cache/cache.module.js";
import { RateLimitModule } from "../ratelimit/ratelimit.module.js";

@Module({
  imports: [GitHubModule, CacheModule, RateLimitModule],
  controllers: [AnalyzeController],
  providers: [AnalyzeService],
  exports: [AnalyzeService],
})
export class AnalyzeModule {}
