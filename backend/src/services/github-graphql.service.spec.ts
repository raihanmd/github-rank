import { Test, TestingModule } from "@nestjs/testing";
import {
  GitHubGraphQLService,
  GitHubGraphQLError,
  GitHubUserNotFoundError,
} from "./github-graphql.service";

describe("GitHubGraphQLService", () => {
  let service: GitHubGraphQLService;
  let originalEnv: NodeJS.ProcessEnv;

  const mockContributionCalendar = {
    totalContributions: 500,
    weeks: [
      {
        contributionDays: [
          { date: "2024-01-01", contributionCount: 3 },
          { date: "2024-01-02", contributionCount: 5 },
          { date: "2024-01-03", contributionCount: 0 },
          { date: "2024-01-04", contributionCount: 2 },
          { date: "2024-01-05", contributionCount: 4 },
          { date: "2024-01-06", contributionCount: 1 },
          { date: "2024-01-07", contributionCount: 0 },
        ],
      },
      {
        contributionDays: [
          { date: "2024-01-08", contributionCount: 2 },
          { date: "2024-01-09", contributionCount: 3 },
          { date: "2024-01-10", contributionCount: 4 },
          { date: "2024-01-11", contributionCount: 5 },
          { date: "2024-01-12", contributionCount: 0 },
          { date: "2024-01-13", contributionCount: 0 },
          { date: "2024-01-14", contributionCount: 1 },
        ],
      },
    ],
  };

  const mockContributionsResponse = {
    data: {
      user: {
        contributionsCollection: {
          contributionCalendar: mockContributionCalendar,
          totalCommitContributions: 350,
          totalPullRequestContributions: 100,
          totalIssuesContributions: 30,
          totalRepositoryContributions: 20,
          restrictedContributionsCount: 0,
        },
      },
    },
  };

  const mockLanguagesResponse = {
    data: {
      user: {
        repositories: {
          nodes: [
            {
              languages: {
                edges: [
                  { size: 50000, node: { name: "TypeScript" } },
                  { size: 30000, node: { name: "JavaScript" } },
                  { size: 10000, node: { name: "CSS" } },
                ],
              },
            },
            {
              languages: {
                edges: [
                  { size: 20000, node: { name: "TypeScript" } },
                  { size: 15000, node: { name: "HTML" } },
                ],
              },
            },
          ],
        },
      },
    },
  };

  beforeEach(() => {
    originalEnv = { ...process.env };
    process.env.GITHUB_TOKEN = "test-token";
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [GitHubGraphQLService],
    }).compile();

    service = module.get<GitHubGraphQLService>(GitHubGraphQLService);
  });

  describe("fetchGraphQLData", () => {
    it("should fetch contributions and languages in parallel", async () => {
      const fetchMock = jest.spyOn(global, "fetch").mockImplementation(
        jest.fn((url: RequestInfo | URL, options?: RequestInit) => {
          const body = options?.body as string | undefined;
          return {
            ok: true,
            status: 200,
            json: () => {
              if (body?.includes("contributionsCollection")) {
                return Promise.resolve(mockContributionsResponse);
              }
              if (body?.includes("repositories")) {
                return Promise.resolve(mockLanguagesResponse);
              }
              return Promise.resolve({});
            },
          };
        }),
      );

      const result = await service.fetchGraphQLData("testuser");

      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(result.contributions.totalCommits).toBe(350);
      expect(result.languages).toHaveLength(4);

      fetchMock.mockRestore();
    });
  });

  describe("fetchContributions", () => {
    it("should return contribution data on success", async () => {
      const fetchMock = jest.spyOn(global, "fetch").mockImplementation(
        jest.fn(() => {
          return {
            ok: true,
            status: 200,
            json: () => Promise.resolve(mockContributionsResponse),
          };
        }),
      );

      const result = await service.fetchContributions("testuser");

      expect(result.totalCommits).toBe(350);
      expect(result.totalContributions).toBe(500);
      expect(result.contributionCalendar.weeks).toHaveLength(2);
      expect(result.activeDays).toBeGreaterThan(0);
      expect(result.streaks.current).toBeGreaterThanOrEqual(0);
      expect(result.streaks.longest).toBeGreaterThan(0);

      fetchMock.mockRestore();
    });

    it("should throw GitHubUserNotFoundError when user not found", async () => {
      const fetchMock = jest.spyOn(global, "fetch").mockImplementation(
        jest.fn(() => {
          return {
            ok: true,
            status: 200,
            json: () =>
              Promise.resolve({
                data: { user: null },
              }),
          };
        }),
      );

      await expect(service.fetchContributions("nonexistent")).rejects.toThrow(
        GitHubUserNotFoundError,
      );

      fetchMock.mockRestore();
    });

    it("should throw GitHubGraphQLError on GraphQL errors", async () => {
      const fetchMock = jest.spyOn(global, "fetch").mockImplementation(
        jest.fn(() => {
          return {
            ok: true,
            status: 200,
            json: () =>
              Promise.resolve({
                errors: [{ message: "User not found" }],
              }),
          };
        }),
      );

      await expect(service.fetchContributions("testuser")).rejects.toThrow(
        GitHubGraphQLError,
      );

      fetchMock.mockRestore();
    });

    it("should throw GitHubGraphQLError on HTTP errors", async () => {
      const fetchMock = jest.spyOn(global, "fetch").mockImplementation(
        jest.fn(() => {
          return {
            ok: false,
            status: 500,
            statusText: "Internal Server Error",
          };
        }),
      );

      await expect(service.fetchContributions("testuser")).rejects.toThrow(
        GitHubGraphQLError,
      );

      fetchMock.mockRestore();
    });
  });

  describe("fetchLanguages", () => {
    it("should return language data aggregated from owned repos", async () => {
      const fetchMock = jest.spyOn(global, "fetch").mockImplementation(
        jest.fn(() => {
          return {
            ok: true,
            status: 200,
            json: () => Promise.resolve(mockLanguagesResponse),
          };
        }),
      );

      const result = await service.fetchLanguages("testuser");

      expect(result).toHaveLength(4);
      expect(result[0].language).toBe("TypeScript");
      expect(result[0].bytes).toBe(70000);
      expect(result[1].language).toBe("JavaScript");
      expect(result[2].language).toBe("HTML");
      expect(result[3].language).toBe("CSS");

      fetchMock.mockRestore();
    });

    it("should return empty array when user has no repositories", async () => {
      const fetchMock = jest.spyOn(global, "fetch").mockImplementation(
        jest.fn(() => {
          return {
            ok: true,
            status: 200,
            json: () =>
              Promise.resolve({
                data: { user: { repositories: { nodes: [] } } },
              }),
          };
        }),
      );

      const result = await service.fetchLanguages("testuser");

      expect(result).toHaveLength(0);

      fetchMock.mockRestore();
    });

    it("should return top 10 languages only", async () => {
      const manyLanguagesResponse = {
        data: {
          user: {
            repositories: {
              nodes: Array(15)
                .fill(null)
                .map((_, i) => ({
                  languages: {
                    edges: Array(10)
                      .fill(null)
                      .map((__, j) => ({
                        size: (i + 1) * (j + 1) * 1000,
                        node: { name: `Language${i * 10 + j}` },
                      })),
                  },
                })),
            },
          },
        },
      };

      const fetchMock = jest.spyOn(global, "fetch").mockImplementation(
        jest.fn(() => {
          return {
            ok: true,
            status: 200,
            json: () => Promise.resolve(manyLanguagesResponse),
          };
        }),
      );

      const result = await service.fetchLanguages("testuser");

      expect(result).toHaveLength(10);

      fetchMock.mockRestore();
    });

    it("should throw GitHubGraphQLError on errors", async () => {
      const fetchMock = jest.spyOn(global, "fetch").mockImplementation(
        jest.fn(() => {
          return {
            ok: false,
            status: 500,
            statusText: "Internal Server Error",
          };
        }),
      );

      await expect(service.fetchLanguages("testuser")).rejects.toThrow(
        GitHubGraphQLError,
      );

      fetchMock.mockRestore();
    });
  });

  describe("authentication", () => {
    it("should include Authorization header when GITHUB_TOKEN is set", async () => {
      process.env.GITHUB_TOKEN = "test-token-123";

      const fetchMock = jest.spyOn(global, "fetch").mockImplementation(
        jest.fn((url: RequestInfo | URL, options?: RequestInit) => {
          expect(options?.headers).toHaveProperty(
            "Authorization",
            "Bearer test-token-123",
          );
          return {
            ok: true,
            status: 200,
            json: () => Promise.resolve(mockContributionsResponse),
          };
        }),
      );

      await service.fetchContributions("testuser");

      fetchMock.mockRestore();
    });

    it("should not include Authorization header when GITHUB_TOKEN is not set", async () => {
      delete process.env.GITHUB_TOKEN;

      const fetchMock = jest.spyOn(global, "fetch").mockImplementation(
        jest.fn((url: RequestInfo | URL, options?: RequestInit) => {
          expect(options?.headers).not.toHaveProperty("Authorization");
          return {
            ok: true,
            status: 200,
            json: () => Promise.resolve(mockContributionsResponse),
          };
        }),
      );

      await service.fetchContributions("testuser");

      fetchMock.mockRestore();
    });
  });

  describe("streak calculation", () => {
    it("should calculate current and longest streaks correctly", async () => {
      const continuousWeeks = {
        data: {
          user: {
            contributionsCollection: {
              contributionCalendar: {
                totalContributions: 10,
                weeks: [
                  {
                    contributionDays: [
                      { date: "2024-01-01", contributionCount: 0 },
                      { date: "2024-01-02", contributionCount: 1 },
                      { date: "2024-01-03", contributionCount: 2 },
                      { date: "2024-01-04", contributionCount: 3 },
                      { date: "2024-01-05", contributionCount: 0 },
                      { date: "2024-01-06", contributionCount: 0 },
                      { date: "2024-01-07", contributionCount: 0 },
                    ],
                  },
                  {
                    contributionDays: [
                      { date: "2024-01-08", contributionCount: 1 },
                      { date: "2024-01-09", contributionCount: 2 },
                      { date: "2024-01-10", contributionCount: 3 },
                      { date: "2024-01-11", contributionCount: 0 },
                      { date: "2024-01-12", contributionCount: 0 },
                      { date: "2024-01-13", contributionCount: 0 },
                      { date: "2024-01-14", contributionCount: 0 },
                    ],
                  },
                ],
              },
              totalCommitContributions: 10,
              totalPullRequestContributions: 0,
              totalIssuesContributions: 0,
              totalRepositoryContributions: 0,
              restrictedContributionsCount: 0,
            },
          },
        },
      };

      const fetchMock = jest.spyOn(global, "fetch").mockImplementation(
        jest.fn(() => {
          return {
            ok: true,
            status: 200,
            json: () => Promise.resolve(continuousWeeks),
          };
        }),
      );

      const result = await service.fetchContributions("testuser");

      expect(result.streaks.longest).toBe(3);
      expect(result.streaks.current).toBe(3);

      fetchMock.mockRestore();
    });
  });
});
