import { Test, TestingModule } from "@nestjs/testing";
import { jest } from "@jest/globals";
import { CacheService } from "./cache.service";

describe("CacheService", () => {
  let service: CacheService;
  let mockRedisGet: jest.Mock;
  let mockRedisSetex: jest.Mock;

  const mockAnalysisResult = {
    overall_grade: "B" as const,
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
        impact: "high" as const,
      },
    ],
    developer_archetype: "The Builder" as const,
  };

  beforeEach(async () => {
    const originalEnv = process.env.REDIS_URL;
    process.env.REDIS_URL = "redis://localhost:6379";

    mockRedisGet = jest.fn();
    mockRedisSetex = jest.fn();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        {
          provide: "REDIS_CLIENT",
          useValue: {
            get: mockRedisGet,
            setex: mockRedisSetex,
            quit: jest.fn(),
          },
        },
        CacheService,
      ],
    }).compile();

    service = module.get<CacheService>(CacheService);

    process.env.REDIS_URL = originalEnv;
  });

  describe("constructor", () => {
    it("should throw error when REDIS_URL is not set", () => {
      const originalEnv = process.env.REDIS_URL;
      delete process.env.REDIS_URL;

      expect(() => new CacheService()).toThrow(
        "REDIS_URL environment variable is not set",
      );

      process.env.REDIS_URL = originalEnv;
    });
  });

  describe("get", () => {
    it("should return null when no cached result exists", async () => {
      mockRedisGet.mockResolvedValue(null);

      const result = await service.get("testuser");

      expect(result).toBeNull();
      expect(mockRedisGet).toHaveBeenCalledWith("analysis:testuser");
    });

    it("should return cached result when exists", async () => {
      mockRedisGet.mockResolvedValue(JSON.stringify(mockAnalysisResult));

      const result = await service.get("testuser");

      expect(result).toEqual(mockAnalysisResult);
      expect(mockRedisGet).toHaveBeenCalledWith("analysis:testuser");
    });
  });

  describe("set", () => {
    it("should store result with 6-hour TTL", async () => {
      mockRedisSetex.mockResolvedValue("OK");

      await service.set("testuser", mockAnalysisResult);

      expect(mockRedisSetex).toHaveBeenCalledWith(
        "analysis:testuser",
        21600,
        JSON.stringify(mockAnalysisResult),
      );
    });

    it("should store result with correct cache key", async () => {
      mockRedisSetex.mockResolvedValue("OK");

      await service.set("anotheruser", mockAnalysisResult);

      expect(mockRedisSetex).toHaveBeenCalledWith(
        "analysis:anotheruser",
        expect.any(Number),
        expect.any(String),
      );
    });
  });

  describe("getCacheKey", () => {
    it("should generate correct cache key format", () => {
      const key = (
        service as unknown as { getCacheKey: (username: string) => string }
      ).getCacheKey.call(service, "testuser");
      expect(key).toBe("analysis:testuser");
    });
  });
});
