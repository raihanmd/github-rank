import { Test, TestingModule } from "@nestjs/testing";
import { jest } from "@jest/globals";
import {
  GitHubService,
  GitHubUserNotFoundError,
  GitHubRateLimitError,
  GitHubApiError,
  GitHubGraphQLError,
} from "./github.service";

describe("GitHubService", () => {
  let service: GitHubService;
  let originalEnv: NodeJS.ProcessEnv;

  const mockProfile = {
    login: "testuser",
    id: 123,
    avatar_url: "https://avatars.githubusercontent.com/u/123",
    name: "Test User",
    company: "Test Company",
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
  };

  const mockRepos = [
    {
      id: 1,
      name: "repo1",
      full_name: "testuser/repo1",
      private: false,
      fork: false,
      html_url: "https://github.com/testuser/repo1",
      url: "https://api.github.com/repos/testuser/repo1",
      description: "A test repo",
      stargazers_count: 10,
      watchers_count: 10,
      forks_count: 5,
      language: "TypeScript",
      topics: ["typescript", "node"],
      size: 1000,
      updated_at: "2024-01-01T00:00:00Z",
      license: { key: "mit", name: "MIT License" },
      forks: 5,
      open_issues: 2,
      watchers: 10,
      default_branch: "main",
    },
  ];

  const mockEvents = [
    {
      id: "1234567890",
      type: "PushEvent",
      actor: {
        login: "testuser",
        id: 123,
        avatar_url: "https://avatars.githubusercontent.com/u/123",
      },
      repo: {
        id: 1,
        name: "testuser/repo1",
        url: "https://api.github.com/repos/testuser/repo1",
      },
      payload: { commits: [] },
      public: true,
      created_at: "2024-01-01T00:00:00Z",
    },
  ];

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
      providers: [GitHubService],
    }).compile();

    service = module.get<GitHubService>(GitHubService);
  });

  describe("fetchProfile (REST)", () => {
    it("should return profile data on success", async () => {
      const fetchMock = jest.spyOn(global, "fetch").mockImplementation(
        jest.fn(() =>
          Promise.resolve({
            ok: true,
            status: 200,
            json: () => Promise.resolve(mockProfile),
            headers: new Map(),
          } as unknown as Response),
        ) as jest.Mock,
      );

      const result = await service.fetchProfile("testuser");

      expect(result.name).toBe("Test User");
      expect(result.followers).toBe(100);
      expect(result.following).toBe(50);

      fetchMock.mockRestore();
    });

    it("should throw GitHubUserNotFoundError when user not found", async () => {
      const fetchMock = jest.spyOn(global, "fetch").mockImplementation(
        jest.fn(() =>
          Promise.resolve({
            ok: false,
            status: 404,
            statusText: "Not Found",
          } as unknown as Response),
        ) as jest.Mock,
      );

      await expect(service.fetchProfile("nonexistent")).rejects.toThrow(
        GitHubUserNotFoundError,
      );

      fetchMock.mockRestore();
    });

    it("should throw GitHubRateLimitError when rate limited", async () => {
      const fetchMock = jest.spyOn(global, "fetch").mockImplementation(
        jest.fn(() =>
          Promise.resolve({
            ok: false,
            status: 403,
            statusText: "Forbidden",
            headers: new Map([["X-RateLimit-Remaining", "0"]]),
          } as unknown as Response),
        ) as jest.Mock,
      );

      await expect(service.fetchProfile("testuser")).rejects.toThrow(
        GitHubRateLimitError,
      );

      fetchMock.mockRestore();
    });
  });

  describe("fetchRepositories (REST)", () => {
    it("should return repositories with default options", async () => {
      const fetchMock = jest.spyOn(global, "fetch").mockImplementation(
        jest.fn(() =>
          Promise.resolve({
            ok: true,
            status: 200,
            json: () => Promise.resolve(mockRepos),
            headers: new Map(),
          } as unknown as Response),
        ) as jest.Mock,
      );

      const result = await service.fetchRepositories("testuser");

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe("repo1");
      expect(result[0].stargazers_count).toBe(10);
      expect(result[0].language).toBe("TypeScript");

      fetchMock.mockRestore();
    });

    it("should respect pagination options", async () => {
      const fetchMock = jest.spyOn(global, "fetch").mockImplementation(
        jest.fn((url: RequestInfo | URL) =>
          Promise.resolve({
            ok: true,
            status: 200,
            json: () => Promise.resolve(mockRepos),
            headers: new Map(),
          } as unknown as Response),
        ) as jest.Mock,
      );

      await service.fetchRepositories("testuser", { perPage: 50, page: 2 });

      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining("per_page=50"),
        expect.any(Object),
      );
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining("page=2"),
        expect.any(Object),
      );

      fetchMock.mockRestore();
    });
  });

  describe("fetchEvents (REST)", () => {
    it("should return events data", async () => {
      const fetchMock = jest.spyOn(global, "fetch").mockImplementation(
        jest.fn(() =>
          Promise.resolve({
            ok: true,
            status: 200,
            json: () => Promise.resolve(mockEvents),
            headers: new Map(),
          } as unknown as Response),
        ) as jest.Mock,
      );

      const result = await service.fetchEvents("testuser");

      expect(result).toHaveLength(1);
      expect(result[0].type).toBe("PushEvent");
      expect(result[0].repo.name).toBe("testuser/repo1");

      fetchMock.mockRestore();
    });
  });

  describe("fetchContributions (GraphQL)", () => {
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

  describe("fetchLanguages (GraphQL)", () => {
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
    it("should include Authorization header when GITHUB_TOKEN is set (REST)", async () => {
      process.env.GITHUB_TOKEN = "test-token-123";

      const fetchMock = jest.spyOn(global, "fetch").mockImplementation(
        jest.fn((url: RequestInfo | URL, options?: RequestInit) => {
          expect(options?.headers).toHaveProperty(
            "Authorization",
            "Bearer test-token-123",
          );
          return Promise.resolve({
            ok: true,
            status: 200,
            json: () => Promise.resolve(mockProfile),
            headers: new Map(),
          } as unknown as Response);
        }) as jest.Mock,
      );

      await service.fetchProfile("testuser");

      fetchMock.mockRestore();
    });

    it("should not include Authorization header when GITHUB_TOKEN is not set (REST)", async () => {
      delete process.env.GITHUB_TOKEN;

      const fetchMock = jest.spyOn(global, "fetch").mockImplementation(
        jest.fn((url: RequestInfo | URL, options?: RequestInit) => {
          expect(options?.headers).not.toHaveProperty("Authorization");
          return Promise.resolve({
            ok: true,
            status: 200,
            json: () => Promise.resolve(mockProfile),
            headers: new Map(),
          } as unknown as Response);
        }) as jest.Mock,
      );

      await service.fetchProfile("testuser");

      fetchMock.mockRestore();
    });

    it("should include Authorization header when GITHUB_TOKEN is set (GraphQL)", async () => {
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

    it("should not include Authorization header when GITHUB_TOKEN is not set (GraphQL)", async () => {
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

  describe("streak calculation (GraphQL)", () => {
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
