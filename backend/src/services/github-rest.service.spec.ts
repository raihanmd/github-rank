import { Test, TestingModule } from "@nestjs/testing";
import {
  GitHubRestService,
  GitHubUserNotFoundError,
  GitHubRateLimitError,
} from "./github-rest.service";

describe("GitHubRestService", () => {
  let service: GitHubRestService;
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

  beforeEach(() => {
    originalEnv = { ...process.env };
    process.env.GITHUB_TOKEN = "test-token";
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [GitHubRestService],
    }).compile();

    service = module.get<GitHubRestService>(GitHubRestService);
  });

  describe("fetchUserData", () => {
    it("should fetch profile, repos, and events in parallel", async () => {
      const fetchMock = jest.spyOn(global, "fetch").mockImplementation(
        jest.fn((url: RequestInfo | URL) =>
          Promise.resolve({
            ok: true,
            status: 200,
            json: () => {
              const urlStr = url.toString();
              if (
                urlStr.includes("/users/") &&
                !urlStr.includes("/repos") &&
                !urlStr.includes("/events")
              ) {
                return Promise.resolve(mockProfile);
              }
              if (urlStr.includes("/repos")) {
                return Promise.resolve(mockRepos);
              }
              if (urlStr.includes("/events")) {
                return Promise.resolve(mockEvents);
              }
              return Promise.resolve({});
            },
            headers: new Map(),
          } as unknown as Response),
        ) as jest.Mock,
      );

      const result = await service.fetchUserData("testuser");

      expect(fetchMock).toHaveBeenCalledTimes(3);
      expect(result.profile.login).toBe("testuser");
      expect(result.repositories).toHaveLength(1);
      expect(result.events).toHaveLength(1);

      fetchMock.mockRestore();
    });
  });

  describe("fetchProfile", () => {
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

  describe("fetchRepositories", () => {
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

  describe("fetchEvents", () => {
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

  describe("authentication", () => {
    it("should include Authorization header when GITHUB_TOKEN is set", async () => {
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

    it("should not include Authorization header when GITHUB_TOKEN is not set", async () => {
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
  });
});
