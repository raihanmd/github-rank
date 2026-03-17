import { Module } from "@nestjs/common";
import { CommonModule } from "./_common/common.module.js";
import { AuthModule } from "./auth/auth.module.js";
import { AiModule } from "./ai/ai.module.js";
import { AnalyzeModule } from "./analyze/analyze.module.js";

@Module({
  imports: [CommonModule, AuthModule, AiModule, AnalyzeModule],
})
export class AppModule {}
