import { Module } from "@nestjs/common";
import { CommonModule } from "./_common/common.module";
import { AuthModule } from "./auth/auth.module";
import { AiModule } from "./ai/ai.module";
import { AnalyzeModule } from "./analyze/analyze.module";

@Module({
  imports: [CommonModule, AuthModule, AiModule, AnalyzeModule],
})
export class AppModule {}
