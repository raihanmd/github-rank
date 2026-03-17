import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Req,
  BadRequestException,
  NotFoundException,
  TooManyRequestsException,
} from "@nestjs/common";
import { Request } from "express";
import { AnalyzeService, RawGitHubData } from "./analyze.service.js";
import { GitHubService } from "../github/github.service.js";
import { AiService } from "../ai/ai.service.js";
import { CacheService } from "../cache/cache.service.js";
import { RateLimitService } from "../ratelimit/ratelimit.service.js";

interface AnalyzeRequestBody {
  username: string;
}

@Controller("analyze")
export class AnalyzeController {
  constructor(
    private readonly analyzeService: AnalyzeService,
    private readonly githubService: GitHubService,
    private readonly aiService: AiService,
    private readonly cacheService: CacheService,
    private readonly rateLimitService: RateLimitService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async analyze(@Body() body: AnalyzeRequestBody, @Req() req: Request) {
    const username = body.username?.trim();

    if (!username) {
      throw new BadRequestException("Username is required");
    }

    const ip = req.ip || "unknown";

    const rateLimitAllowed = await this.rateLimitService.isAllowed(
      ip,
      username,
    );
    if (!rateLimitAllowed) {
      throw new TooManyRequestsException({ error: "rate_limited" });
    }

    const cached = await this.cacheService.get(username);
    if (cached) {
      return cached;
    }

    const rawData = await this.fetchGitHubData(username);
    const analysisInput = this.analyzeService.normalizeToAnalysisInput(rawData);
    const result = await this.aiService.analyze(analysisInput);

    await this.cacheService.set(username, result);

    return result;
  }

  private async fetchGitHubData(username: string): Promise<RawGitHubData> {
    try {
      const [profile, repositories, events, contributions, languages] =
        await Promise.all([
          this.githubService.fetchProfile(username),
          this.githubService.fetchRepositories(username),
          this.githubService.fetchEvents(username),
          this.githubService.fetchContributions(username),
          this.githubService.fetchLanguages(username),
        ]);

      return {
        username,
        rest: {
          profile,
          repositories,
          events,
        },
        graphql: {
          contributions,
          languages,
        },
      };
    } catch (error) {
      if (error instanceof Error) {
        if (error.name === "GitHubUserNotFoundError") {
          throw new NotFoundException({ error: "user_not_found" });
        }
        if (error.name === "GitHubRateLimitError") {
          throw new TooManyRequestsException({ error: "rate_limited" });
        }
      }
      throw error;
    }
  }
}
