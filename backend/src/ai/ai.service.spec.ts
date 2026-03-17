import { Test, TestingModule } from "@nestjs/testing";
import { jest } from "@jest/globals";
import { AiService } from "./ai.service";
import { AnalysisInput } from "../types/shared";

describe("AiService", () => {
  let service: AiService;

  const mockAnalysisInput: AnalysisInput = {
    username: "testuser",
    profile: {
      name: "Test User",
      bio: "A passionate developer",
      company: "Tech Corp",
      location: "San Francisco",
      followers: 150,
      following: 50,
      avatar: "https://github.com/testuser.png",
      created_at: "2020-01-15T00:00:00Z",
    },
    repositories: [
      {
        name: "awesome-project",
        stars: 100,
        forks: 20,
        language: "TypeScript",
        topics: ["react", "nodejs"],
        size: 5000,
        updated_at: "2024-01-01T00:00:00Z",
        is_fork: false,
        license: "MIT",
      },
      {
        name: "another-repo",
        stars: 50,
        forks: 10,
        language: "Python",
        topics: ["ml"],
        size: 3000,
        updated_at: "2023-12-01T00:00:00Z",
        is_fork: true,
        license: "Apache-2.0",
      },
    ],
    contributions: {
      totalCommits: 500,
      totalContributions: 600,
      contributionCalendar: {
        weeks: [],
      },
      streaks: {
        current: 7,
        longest: 30,
      },
      activeDays: 200,
    },
    languages: [
      { language: "TypeScript", bytes: 100000 },
      { language: "Python", bytes: 50000 },
      { language: "JavaScript", bytes: 30000 },
    ],
    social: {
      followersCount: 150,
      followingCount: 50,
      starredReposCount: 30,
    },
    recentEvents: [
      {
        type: "PushEvent",
        repo: "testuser/awesome-project",
        date: "2024-01-10T00:00:00Z",
        description: "Pushed to main",
      },
    ],
    profileReadme: {
      content: "# Test User\n\nWelcome to my profile!",
    },
  };

  const mockValidAiResponse = {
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

  beforeEach(async () => {
    const originalEnv = process.env.AI_API_KEY;
    process.env.AI_API_KEY = "test-api-key";

    const module: TestingModule = await Test.createTestingModule({
      providers: [AiService],
    }).compile();

    service = module.get<AiService>(AiService);

    process.env.AI_API_KEY = originalEnv;
  });

  describe("getApiKey", () => {
    it("should throw error when API key is not set", () => {
      const originalEnv = process.env.AI_API_KEY;
      delete process.env.AI_API_KEY;

      const testService = new AiService();
      expect(() =>
        (testService as unknown as { getApiKey: () => string }).getApiKey(),
      ).toThrow("AI_API_KEY environment variable is not set");

      process.env.AI_API_KEY = originalEnv;
    });

    it("should return API key when set", () => {
      const originalEnv = process.env.AI_API_KEY;
      process.env.AI_API_KEY = "test-key";

      const testService = new AiService();
      expect(
        (testService as unknown as { getApiKey: () => string }).getApiKey(),
      ).toBe("test-key");

      process.env.AI_API_KEY = originalEnv;
    });
  });

  describe("buildPrompt", () => {
    it("should build a prompt with all input data", () => {
      const { user } = (
        service as unknown as { buildPrompt: (input: AnalysisInput) => { system: string; user: string } }
      ).buildPrompt.call(service, mockAnalysisInput);

      expect(user).toContain("testuser");
      expect(user).toContain("Test User");
      expect(user).toContain("awesome-project");
      expect(user).toContain("TypeScript");
      expect(user).toContain("500");
    });

    it("should handle missing optional fields", () => {
      const minimalInput: AnalysisInput = {
        username: "newuser",
        profile: {
          name: null,
          bio: null,
          company: null,
          location: null,
          followers: 0,
          following: 0,
          avatar: null,
          created_at: "2024-01-01T00:00:00Z",
        },
        repositories: [],
        contributions: {
          totalCommits: 0,
          totalContributions: 0,
          contributionCalendar: { weeks: [] },
          streaks: { current: 0, longest: 0 },
          activeDays: 0,
        },
        languages: [],
        social: {
          followersCount: 0,
          followingCount: 0,
          starredReposCount: 0,
        },
        recentEvents: [],
        profileReadme: { content: null },
      };

      const { user } = (
        service as unknown as { buildPrompt: (input: AnalysisInput) => { system: string; user: string } }
      ).buildPrompt.call(service, minimalInput);

      expect(user).toContain("newuser");
      expect(user).toContain("Not provided");
    });

    it("should return system and user prompts separately", () => {
      const { system, user } = (
        service as unknown as { buildPrompt: (input: AnalysisInput) => { system: string; user: string } }
      ).buildPrompt.call(service, mockAnalysisInput);

      expect(system).toBeDefined();
      expect(system).toContain("You are an expert GitHub profile analyst");
      expect(user).toBeDefined();
      expect(user).toContain("Analyze the following GitHub profile data");
    });
  });

  describe("parseAndValidateResponse", () => {
    it("should parse and validate valid JSON response", () => {
      const result = (
        service as unknown as {
          parseAndValidateResponse: (response: string) => unknown;
        }
      ).parseAndValidateResponse.call(
        service,
        JSON.stringify(mockValidAiResponse),
      );

      expect(result).toMatchObject(mockValidAiResponse);
    });

    it("should extract JSON from response with surrounding text", () => {
      const responseWithText = `Here is your analysis:\n${JSON.stringify(mockValidAiResponse)}\nLet me know if you need anything else!`;

      const result = (
        service as unknown as {
          parseAndValidateResponse: (response: string) => unknown;
        }
      ).parseAndValidateResponse.call(service, responseWithText);

      expect(result).toMatchObject(mockValidAiResponse);
    });

    it("should throw on invalid JSON", () => {
      expect(() =>
        (
          service as unknown as {
            parseAndValidateResponse: (response: string) => unknown;
          }
        ).parseAndValidateResponse.call(service, "not valid json"),
      ).toThrow();
    });

    it("should throw on invalid schema", () => {
      const invalidResponse = JSON.stringify({
        overall_grade: "X",
        overall_score: 150,
        summary: "test",
      });

      expect(() =>
        (
          service as unknown as {
            parseAndValidateResponse: (response: string) => unknown;
          }
        ).parseAndValidateResponse.call(service, invalidResponse),
      ).toThrow();
    });
  });

  describe("analyze", () => {
    it("should throw error when API key is not configured", async () => {
      const originalEnv = process.env.AI_API_KEY;
      delete process.env.AI_API_KEY;

      const testService = new AiService();

      await expect(testService.analyze(mockAnalysisInput)).rejects.toThrow(
        "AI_API_KEY environment variable is not set",
      );

      process.env.AI_API_KEY = originalEnv;
    });

    it("should call API and return validated result", async () => {
      const originalEnv = process.env.AI_API_KEY;
      process.env.AI_API_KEY = "test-api-key";

      const mockFetch = jest.fn().mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            choices: [
              { message: { content: JSON.stringify(mockValidAiResponse) } },
            ],
          }),
      });

      jest.spyOn(global, "fetch").mockImplementation(mockFetch as typeof fetch);

      const result = await service.analyze(mockAnalysisInput);

      expect(result).toMatchObject(mockValidAiResponse);
      expect(mockFetch).toHaveBeenCalled();

      jest.restoreAllMocks();
      process.env.AI_API_KEY = originalEnv;
    });

    it("should handle API errors", async () => {
      const originalEnv = process.env.AI_API_KEY;
      process.env.AI_API_KEY = "test-api-key";

      const mockFetch = jest.fn().mockResolvedValue({
        ok: false,
        status: 401,
        text: () => Promise.resolve("Unauthorized"),
      });

      jest.spyOn(global, "fetch").mockImplementation(mockFetch as typeof fetch);

      await expect(service.analyze(mockAnalysisInput)).rejects.toThrow(
        "Kilo AI API error: 401 - Unauthorized",
      );

      jest.restoreAllMocks();
      process.env.AI_API_KEY = originalEnv;
    });
  });
});
