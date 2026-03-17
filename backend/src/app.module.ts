import { Module } from "@nestjs/common";
import { CommonModule } from "./_common/common.module";
import { AuthModule } from "./auth/auth.module";
import { AiModule } from "./ai/ai.module";

@Module({
  imports: [CommonModule, AuthModule, AiModule],
})
export class AppModule {}
