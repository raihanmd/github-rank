import { Test, TestingModule } from "@nestjs/testing";
import { AnalyzeService, RawGitHubData } from "./analyze.service.js";

describe("AnalyzeService", () => {
  let service: AnalyzeService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AnalyzeService],
    }).compile();

    service = module.get<AnalyzeService>(AnalyzeService);
  });

  describe("normalizeToAnalysisInput", () => {
    const mockRestData = {
      profile: {
        login: "testuser",
        id: 1,
        avatar_url: "https://avatars.githubusercontent.com/u/1",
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
      repositories: [
        {
          id: 1,
          name: "repo1",
          full_name: "testuser/repo1",
          private: false,
          fork: false,
          html_url: "https://github.com/testuser/repo1",
          description: "Test repo",
          url: "https://api.github.com/repos/testuser/repo1",
          stargazers_count: 50,
          watchers_count: 10,
          forks_count: 5,
          language: "TypeScript",
          topics: ["typescript", "node"],
          size: 1000,
          updated_at: "2024-01-01T00:00:00Z",
          license: { key: "mit", name: "MIT" },
          forks: 5,
          open_issues: 2,
          watchers: 10,
          default_branch: "main",
        },
        {
          id: 2,
          name: "repo2",
          full_name: "testuser/repo2",
          private: true,
          fork: false,
          html_url: "https://github.com/testuser/repo2",
          description: "Private repo",
          url: "https://api.github.com/repos/testuser/repo2",
          stargazers_count: 0,
          watchers_count: 0,
          forks_count: 0,
          language: null,
          topics: [],
          size: 500,
          updated_at: "2024-01-01T00:00:00Z",
          license: null,
          forks: 0,
          open_issues: 0,
          watchers: 0,
          default_branch: "main",
        },
      ],
      events: [
        {
          id: "1",
          type: "PushEvent",
          actor: {
            login: "testuser",
            id: 1,
            avatar_url: "https://avatars.githubusercontent.com/u/1",
          },
          repo: {
            id: 1,
            name: "testuser/repo1",
            url: "https://api.github.com/repos/testuser/repo1",
          },
          payload: { commits: [{ message: "Test commit" }] },
          public: true,
          created_at: "2024-01-01T00:00:00Z",
        },
        {
          id: "2",
          type: "PullRequestEvent",
          actor: {
            login: "testuser",
            id: 1,
            avatar_url: "https://avatars.githubusercontent.com/u/1",
          },
          repo: {
            id: 1,
            name: "testuser/repo1",
            url: "https://api.github.com/repos/testuser/repo1",
          },
          payload: { action: "opened" },
          public: true,
          created_at: "2024-01-02T00:00:00Z",
        },
      ],
    };

    const mockGraphQLData = {
      contributions: {
        totalCommits: 100,
        totalContributions: 200,
        contributionCalendar: {
          weeks: [
            {
              contributionDays: [
                { date: "2024-01-01", contributionCount: 5 },
                { date: "2024-01-02", contributionCount: 3 },
              ],
            },
          ],
        },
        streaks: { current: 10, longest: 30 },
        activeDays: 50,
      },
      languages: [
        { language: "TypeScript", bytes: 50000 },
        { language: "JavaScript", bytes: 30000 },
      ],
    };

    const mockRawData: RawGitHubData = {
      username: "testuser",
      rest: mockRestData,
      graphql: mockGraphQLData,
    };

    it("should normalize profile data correctly", () => {
      const result = service.normalizeToAnalysisInput(mockRawData);

      expect(result.profile.name).toBe("Test User");
      expect(result.profile.bio).toBe("Test bio");
      expect(result.profile.company).toBe("Test Corp");
      expect(result.profile.location).toBe("Test City");
      expect(result.profile.followers).toBe(100);
      expect(result.profile.following).toBe(50);
    });

    it("should normalize repositories correctly", () => {
      const result = service.normalizeToAnalysisInput(mockRawData);

      expect(result.repositories).toHaveLength(1);
      expect(result.repositories[0].name).toBe("repo1");
      expect(result.repositories[0].stars).toBe(50);
      expect(result.repositories[0].forks).toBe(5);
      expect(result.repositories[0].language).toBe("TypeScript");
      expect(result.repositories[0].topics).toEqual(["typescript", "node"]);
    });

    it("should exclude private repositories", () => {
      const result = service.normalizeToAnalysisInput(mockRawData);

      expect(result.repositories.every((r) => !r.name.includes("repo2"))).toBe(
        true,
      );
    });

    it("should normalize contributions correctly", () => {
      const result = service.normalizeToAnalysisInput(mockRawData);

      expect(result.contributions.totalCommits).toBe(100);
      expect(result.contributions.totalContributions).toBe(200);
      expect(result.contributions.streaks.current).toBe(10);
      expect(result.contributions.streaks.longest).toBe(30);
    });

    it("should normalize languages correctly", () => {
      const result = service.normalizeToAnalysisInput(mockRawData);

      expect(result.languages).toHaveLength(2);
      expect(result.languages[0].language).toBe("TypeScript");
      expect(result.languages[0].bytes).toBe(50000);
    });

    it("should normalize social data correctly", () => {
      const result = service.normalizeToAnalysisInput(mockRawData);

      expect(result.social.followersCount).toBe(100);
      expect(result.social.followingCount).toBe(50);
    });

    it("should normalize events correctly", () => {
      const result = service.normalizeToAnalysisInput(mockRawData);

      expect(result.recentEvents).toHaveLength(2);
      expect(result.recentEvents[0].type).toBe("PushEvent");
      expect(result.recentEvents[0].description).toBe("Pushed 1 commit");
    });

    it("should set profileReadme to null", () => {
      const result = service.normalizeToAnalysisInput(mockRawData);

      expect(result.profileReadme.content).toBeNull();
    });

    it("should handle empty repositories array", () => {
      const emptyReposData: RawGitHubData = {
        ...mockRawData,
        rest: {
          ...mockRestData,
          repositories: [],
        },
      };

      const result = service.normalizeToAnalysisInput(emptyReposData);

      expect(result.repositories).toEqual([]);
    });

    it("should handle empty events array", () => {
      const emptyEventsData: RawGitHubData = {
        ...mockRawData,
        rest: {
          ...mockRestData,
          events: [],
        },
      };

      const result = service.normalizeToAnalysisInput(emptyEventsData);

      expect(result.recentEvents).toEqual([]);
    });

    it("should handle null profile fields", () => {
      const nullProfileData: RawGitHubData = {
        ...mockRawData,
        rest: {
          ...mockRestData,
          profile: {
            ...mockRestData.profile,
            name: null,
            bio: null,
            company: null,
            location: null,
            avatar_url: null,
          },
        },
      };

      const result = service.normalizeToAnalysisInput(nullProfileData);

      expect(result.profile.name).toBeNull();
      expect(result.profile.bio).toBeNull();
      expect(result.profile.company).toBeNull();
      expect(result.profile.location).toBeNull();
      expect(result.profile.avatar).toBeNull();
    });

    it("should handle repositories with null language", () => {
      const nullLanguageData: RawGitHubData = {
        ...mockRawData,
        rest: {
          ...mockRestData,
          repositories: [
            {
              ...mockRestData.repositories[0],
              language: null,
              topics: [],
            },
          ],
        },
      };

      const result = service.normalizeToAnalysisInput(nullLanguageData);

      expect(result.repositories[0].language).toBeNull();
    });

    it("should limit repositories to 100", () => {
      const manyRepos = Array.from({ length: 150 }, (_, i) => ({
        ...mockRestData.repositories[0],
        id: i,
        name: `repo${i}`,
      }));

      const manyReposData: RawGitHubData = {
        ...mockRawData,
        rest: {
          ...mockRestData,
          repositories: manyRepos,
        },
      };

      const result = service.normalizeToAnalysisInput(manyReposData);

      expect(result.repositories).toHaveLength(100);
    });
  });
});
