import { Test, TestingModule } from "@nestjs/testing";
import { jest } from "@jest/globals";
import { RateLimitService } from "./ratelimit.service";

describe("RateLimitService", () => {
  let service: RateLimitService;
  let mockRedisIncr: jest.Mock;
  let mockRedisExpire: jest.Mock;
  let mockRedisGet: jest.Mock;
  let mockRedisTtl: jest.Mock;

  beforeEach(async () => {
    const originalEnv = { ...process.env };
    process.env.REDIS_URL = "redis://localhost:6379";
    process.env.RATE_LIMIT_MAX_PER_IP = "10";

    mockRedisIncr = jest.fn();
    mockRedisExpire = jest.fn();
    mockRedisGet = jest.fn();
    mockRedisTtl = jest.fn();

    const mockRedis = {
      incr: mockRedisIncr,
      expire: mockRedisExpire,
      get: mockRedisGet,
      ttl: mockRedisTtl,
      quit: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        {
          provide: "RATELIMIT_REDIS_CLIENT",
          useValue: mockRedis,
        },
        RateLimitService,
      ],
    }).compile();

    service = module.get<RateLimitService>(RateLimitService);

    process.env = originalEnv;
  });

  describe("constructor", () => {
    it("should throw error when REDIS_URL is not set", () => {
      const originalEnv = { ...process.env };
      delete process.env.REDIS_URL;

      expect(() => new RateLimitService()).toThrow(
        "REDIS_URL environment variable is not set",
      );

      process.env = originalEnv;
    });

    it("should use default max requests when RATE_LIMIT_MAX_PER_IP is not set", () => {
      const originalEnv = { ...process.env };
      process.env.REDIS_URL = "redis://localhost:6379";
      delete process.env.RATE_LIMIT_MAX_PER_IP;

      const service = new RateLimitService();
      expect(service).toBeDefined();

      process.env = originalEnv;
    });

    it("should use custom max requests from RATE_LIMIT_MAX_PER_IP", () => {
      const originalEnv = { ...process.env };
      process.env.REDIS_URL = "redis://localhost:6379";
      process.env.RATE_LIMIT_MAX_PER_IP = "5";

      const service = new RateLimitService();
      expect(service).toBeDefined();

      process.env = originalEnv;
    });
  });

  describe("getRateLimitKey", () => {
    it("should generate correct rate limit key format", () => {
      const key = (
        service as unknown as {
          getRateLimitKey: (ip: string, username: string) => string;
        }
      ).getRateLimitKey.call(service, "192.168.1.1", "testuser");
      expect(key).toBe("ratelimit:192.168.1.1:testuser");
    });
  });

  describe("isAllowed", () => {
    it("should return true when under the limit", async () => {
      mockRedisIncr.mockResolvedValue(1);
      mockRedisExpire.mockResolvedValue(1);

      const result = await service.isAllowed("192.168.1.1", "testuser");

      expect(result).toBe(true);
      expect(mockRedisIncr).toHaveBeenCalledWith(
        "ratelimit:192.168.1.1:testuser",
      );
      expect(mockRedisExpire).toHaveBeenCalledWith(
        "ratelimit:192.168.1.1:testuser",
        3600,
      );
    });

    it("should return true when at the limit", async () => {
      mockRedisIncr.mockResolvedValue(10);

      const result = await service.isAllowed("192.168.1.1", "testuser");

      expect(result).toBe(true);
    });

    it("should return false when over the limit", async () => {
      mockRedisIncr.mockResolvedValue(11);

      const result = await service.isAllowed("192.168.1.1", "testuser");

      expect(result).toBe(false);
    });

    it("should not set expire on subsequent requests", async () => {
      mockRedisIncr.mockResolvedValue(5);

      await service.isAllowed("192.168.1.1", "testuser");

      expect(mockRedisExpire).not.toHaveBeenCalled();
    });
  });

  describe("getRemainingRequests", () => {
    it("should return remaining requests when under limit", async () => {
      mockRedisGet.mockResolvedValue("5");

      const result = await service.getRemainingRequests(
        "192.168.1.1",
        "testuser",
      );

      expect(result).toBe(5);
    });

    it("should return 0 when at limit", async () => {
      mockRedisGet.mockResolvedValue("10");

      const result = await service.getRemainingRequests(
        "192.168.1.1",
        "testuser",
      );

      expect(result).toBe(0);
    });

    it("should return 0 when over limit", async () => {
      mockRedisGet.mockResolvedValue("15");

      const result = await service.getRemainingRequests(
        "192.168.1.1",
        "testuser",
      );

      expect(result).toBe(0);
    });

    it("should return max when no requests made", async () => {
      mockRedisGet.mockResolvedValue(null);

      const result = await service.getRemainingRequests(
        "192.168.1.1",
        "testuser",
      );

      expect(result).toBe(10);
    });
  });

  describe("getResetTime", () => {
    it("should return future timestamp when key has TTL", async () => {
      mockRedisTtl.mockResolvedValue(1800);

      const result = await service.getResetTime("192.168.1.1", "testuser");

      expect(result).toBeGreaterThan(Date.now());
    });

    it("should return 0 when key has no TTL", async () => {
      mockRedisTtl.mockResolvedValue(-1);

      const result = await service.getResetTime("192.168.1.1", "testuser");

      expect(result).toBe(0);
    });
  });
});
