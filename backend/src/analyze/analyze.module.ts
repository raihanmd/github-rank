import { Module } from "@nestjs/common";
import { AnalyzeService } from "./analyze.service.js";

@Module({
  providers: [AnalyzeService],
  exports: [AnalyzeService],
})
export class AnalyzeModule {}
