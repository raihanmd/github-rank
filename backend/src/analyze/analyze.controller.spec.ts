import { Test, TestingModule } from "@nestjs/testing";
import { jest } from "@jest/globals";
import { AnalyzeController } from "./analyze.controller.js";
import { AnalyzeService } from "./analyze.service.js";
import { GitHubService } from "../github/github.service.js";
import { AiService } from "../ai/ai.service.js";
import { CacheService } from "../cache/cache.service.js";
import { RateLimitService } from "../ratelimit/ratelimit.service.js";
import {
  NotFoundException,
  BadRequestException,
  TooManyRequestsException,
} from "@nestjs/common";
import { GitHubUserNotFoundError } from "../github/github.service.js";
import { AnalysisResult } from "../types/shared.js";

describe("AnalyzeController", () => {
  let controller: AnalyzeController;
  let analyzeService: AnalyzeService;
  let githubService: GitHubService;
  let aiService: AiService;
  let cacheService: CacheService;
  let rateLimitService: RateLimitService;

  const mockAnalysisResult: AnalysisResult = {
    overall_grade: "B",
    overall_score: 75,
    summary: "Test user shows strong consistency and good project diversity.",
    dimensions: {
      consistency: {
        score: 80,
        label: "Strong",
        insight: "Regular contribution patterns",
      },
      impact: { score: 70, label: "Good", insight: "Growing project reach" },
      breadth: {
        score: 75,
        label: "Good",
        insight: "Multiple language proficiency",
      },
      depth: {
        score: 70,
        label: "Good",
        insight: "Active project maintenance",
      },
      collaboration: {
        score: 65,
        label: "Moderate",
        insight: "Room for more open source",
      },
      presentation: {
        score: 85,
        label: "Excellent",
        insight: "Well-documented profile",
      },
    },
    strengths: ["Consistent contributor", "Good language diversity"],
    gaps: ["Low open source collaboration"],
    advice: [
      {
        title: "Increase impact",
        action: "Focus on popular projects",
        impact: "high",
      },
    ],
    developer_archetype: "The Builder",
  };

  const mockRawGitHubData = {
    username: "testuser",
    rest: {
      profile: {
        login: "testuser",
        id: 123,
        avatar_url: "https://github.com/testuser.png",
        name: "Test User",
        company: "Test Corp",
        blog: "https://test.com",
        location: "Test City",
        email: "test@test.com",
        bio: "Test bio",
        twitter_username: "testuser",
        public_repos: 10,
        public_gists: 5,
        followers: 100,
        following: 50,
        created_at: "2020-01-01T00:00:00Z",
        updated_at: "2024-01-01T00:00:00Z",
      },
      repositories: [],
      events: [],
    },
    graphql: {
      contributions: {
        totalCommits: 100,
        totalContributions: 200,
        contributionCalendar: { weeks: [] },
        streaks: { current: 5, longest: 10 },
        activeDays: 50,
      },
      languages: [],
    },
  };

  const mockAnalysisInput = {
    username: "testuser",
    profile: {
      name: "Test User",
      bio: "Test bio",
      company: "Test Corp",
      location: "Test City",
      followers: 100,
      following: 50,
      avatar: "https://github.com/testuser.png",
      created_at: "2020-01-01T00:00:00Z",
    },
    repositories: [],
    contributions: {
      totalCommits: 100,
      totalContributions: 200,
      contributionCalendar: { weeks: [] },
      streaks: { current: 5, longest: 10 },
      activeDays: 50,
    },
    languages: [],
    social: {
      followersCount: 100,
      followingCount: 50,
      starredReposCount: 0,
    },
    recentEvents: [],
    profileReadme: { content: null },
  };

  const mockReq = { ip: "127.0.0.1" } as any;

  beforeEach(async () => {
    const mockRateLimitService = {
      isAllowed: jest.fn().mockResolvedValue(true),
    };

    const mockCacheService = {
      get: jest.fn().mockResolvedValue(null),
      set: jest.fn().mockResolvedValue(undefined),
    };

    const mockAnalyzeService = {
      normalizeToAnalysisInput: jest.fn().mockReturnValue(mockAnalysisInput),
    };

    const mockGitHubService = {
      fetchProfile: jest.fn(),
      fetchRepositories: jest.fn(),
      fetchEvents: jest.fn(),
      fetchContributions: jest.fn(),
      fetchLanguages: jest.fn(),
    };

    const mockAiService = {
      analyze: jest.fn().mockResolvedValue(mockAnalysisResult),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AnalyzeController],
      providers: [
        { provide: AnalyzeService, useValue: mockAnalyzeService },
        { provide: GitHubService, useValue: mockGitHubService },
        { provide: AiService, useValue: mockAiService },
        { provide: CacheService, useValue: mockCacheService },
        { provide: RateLimitService, useValue: mockRateLimitService },
      ],
    }).compile();

    controller = module.get<AnalyzeController>(AnalyzeController);
    analyzeService = module.get<AnalyzeService>(AnalyzeService);
    githubService = module.get<GitHubService>(GitHubService);
    aiService = module.get<AiService>(AiService);
    cacheService = module.get<CacheService>(CacheService);
    rateLimitService = module.get<RateLimitService>(RateLimitService);
  });

  describe("analyze", () => {
    it("should return 400 when username is missing", async () => {
      await expect(
        controller.analyze({ username: "" }, mockReq),
      ).rejects.toThrow(BadRequestException);
    });

    it("should return 429 when rate limit is exceeded", async () => {
      (rateLimitService.isAllowed as jest.Mock).mockResolvedValueOnce(false);

      await expect(
        controller.analyze({ username: "testuser" }, mockReq),
      ).rejects.toThrow(TooManyRequestsException);
    });

    it("should return cached result when available", async () => {
      (cacheService.get as jest.Mock).mockResolvedValueOnce(mockAnalysisResult);

      const result = await controller.analyze(
        { username: "testuser" },
        mockReq,
      );

      expect(result).toEqual(mockAnalysisResult);
      expect(githubService.fetchProfile).not.toHaveBeenCalled();
    });

    it("should return 404 when GitHub user not found", async () => {
      (githubService.fetchProfile as jest.Mock).mockRejectedValueOnce(
        new GitHubUserNotFoundError("nonexistent"),
      );

      await expect(
        controller.analyze({ username: "nonexistent" }, mockReq),
      ).rejects.toThrow(NotFoundException);
    });

    it("should return analysis result on success", async () => {
      (githubService.fetchProfile as jest.Mock).mockResolvedValue(
        mockRawGitHubData.rest.profile,
      );
      (githubService.fetchRepositories as jest.Mock).mockResolvedValue([]);
      (githubService.fetchEvents as jest.Mock).mockResolvedValue([]);
      (githubService.fetchContributions as jest.Mock).mockResolvedValue(
        mockRawGitHubData.graphql.contributions,
      );
      (githubService.fetchLanguages as jest.Mock).mockResolvedValue([]);

      const result = await controller.analyze(
        { username: "testuser" },
        mockReq,
      );

      expect(result).toEqual(mockAnalysisResult);
      expect(cacheService.set).toHaveBeenCalledWith(
        "testuser",
        mockAnalysisResult,
      );
    });

    it("should check rate limit with correct parameters", async () => {
      await controller.analyze({ username: "testuser" }, mockReq);

      expect(rateLimitService.isAllowed).toHaveBeenCalledWith(
        "127.0.0.1",
        "testuser",
      );
    });

    it("should normalize GitHub data before AI analysis", async () => {
      (githubService.fetchProfile as jest.Mock).mockResolvedValue(
        mockRawGitHubData.rest.profile,
      );
      (githubService.fetchRepositories as jest.Mock).mockResolvedValue([]);
      (githubService.fetchEvents as jest.Mock).mockResolvedValue([]);
      (githubService.fetchContributions as jest.Mock).mockResolvedValue(
        mockRawGitHubData.graphql.contributions,
      );
      (githubService.fetchLanguages as jest.Mock).mockResolvedValue([]);

      await controller.analyze({ username: "testuser" }, mockReq);

      expect(analyzeService.normalizeToAnalysisInput).toHaveBeenCalled();
    });
  });
});
