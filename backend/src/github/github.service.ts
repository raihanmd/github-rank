import { Injectable } from "@nestjs/common";
import { ContributionData, LanguageData } from "../types/shared.js";

export interface GitHubProfileResponse {
  login: string;
  id: number;
  avatar_url: string;
  name: string | null;
  company: string | null;
  blog: string;
  location: string | null;
  email: string | null;
  bio: string | null;
  twitter_username: string | null;
  public_repos: number;
  public_gists: number;
  followers: number;
  following: number;
  created_at: string;
  updated_at: string;
}

export interface GitHubRepoResponse {
  id: number;
  name: string;
  full_name: string;
  private: boolean;
  fork: boolean;
  html_url: string;
  description: string | null;
  url: string;
  stargazers_count: number;
  watchers_count: number;
  forks_count: number;
  language: string | null;
  topics: string[];
  size: number;
  updated_at: string;
  license: { key: string; name: string } | null;
  forks: number;
  open_issues: number;
  watchers: number;
  default_branch: string;
}

export interface GitHubEventResponse {
  id: string;
  type: string;
  actor: {
    login: string;
    id: number;
    avatar_url: string;
  };
  repo: {
    id: number;
    name: string;
    url: string;
  };
  payload: Record<string, unknown>;
  public: boolean;
  created_at: string;
}

export interface GitHubUserData {
  profile: GitHubProfileResponse;
  repositories: GitHubRepoResponse[];
  events: GitHubEventResponse[];
}

export interface GitHubGraphQLData {
  contributions: ContributionData;
  languages: LanguageData[];
}

const CONTRIBUTION_QUERY = `
query($username: String!) {
  user(login: $username) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
          }
        }
      }
      totalCommitContributions
      totalPullRequestContributions
      totalIssuesContributions
      totalRepositoryContributions
      restrictedContributionsCount
    }
  }
}
`;

const LANGUAGES_QUERY = `
query($username: String!, $first: Int) {
  user(login: $username) {
    repositories(first: $first, ownerAffiliations: OWNER, orderBy: {field: UPDATED_AT, direction: DESC}) {
      nodes {
        languages(first: 100, orderBy: {field: SIZE, direction: DESC}) {
          edges {
            size
            node {
              name
            }
          }
        }
      }
    }
  }
}
`;

interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

interface ContributionsResponse {
  user: {
    contributionsCollection: {
      contributionCalendar: {
        totalContributions: number;
        weeks: Array<{
          contributionDays: Array<{
            date: string;
            contributionCount: number;
          }>;
        }>;
      };
      totalCommitContributions: number;
      totalPullRequestContributions: number;
      totalIssuesContributions: number;
      totalRepositoryContributions: number;
      restrictedContributionsCount: number;
    };
  };
}

interface LanguagesResponse {
  user: {
    repositories: {
      nodes: Array<{
        languages: {
          edges: Array<{
            size: number;
            node: { name: string };
          }>;
        };
      }>;
    };
  };
}

@Injectable()
export class GitHubService {
  private readonly restBaseUrl = "https://api.github.com";
  private readonly graphqlBaseUrl = "https://api.github.com/graphql";

  constructor() {}

  private get token(): string | undefined {
    return process.env.GITHUB_TOKEN;
  }

  private getRestHeaders(): HeadersInit {
    const headers: HeadersInit = {
      Accept: "application/vnd.github.v3+json",
    };
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }
    return headers;
  }

  private getGraphQLHeaders(): HeadersInit {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }
    return headers;
  }

  async fetchProfile(username: string): Promise<GitHubProfileResponse> {
    const response = await fetch(`${this.restBaseUrl}/users/${username}`, {
      headers: this.getRestHeaders(),
    });

    if (response.status === 404) {
      throw new GitHubUserNotFoundError(username);
    }

    if (response.status === 403) {
      const rateLimitRemaining = response.headers.get("X-RateLimit-Remaining");
      if (rateLimitRemaining === "0") {
        throw new GitHubRateLimitError();
      }
    }

    if (!response.ok) {
      throw new GitHubApiError(
        `Failed to fetch profile: ${response.statusText}`,
        response.status,
      );
    }

    return response.json() as Promise<GitHubProfileResponse>;
  }

  async fetchRepositories(
    username: string,
    options?: { perPage?: number; page?: number },
  ): Promise<GitHubRepoResponse[]> {
    const perPage = options?.perPage ?? 100;
    const page = options?.page ?? 1;

    const response = await fetch(
      `${this.restBaseUrl}/users/${username}/repos?per_page=${perPage}&page=${page}&sort=updated`,
      {
        headers: this.getRestHeaders(),
      },
    );

    if (response.status === 404) {
      throw new GitHubUserNotFoundError(username);
    }

    if (response.status === 403) {
      const rateLimitRemaining = response.headers.get("X-RateLimit-Remaining");
      if (rateLimitRemaining === "0") {
        throw new GitHubRateLimitError();
      }
    }

    if (!response.ok) {
      throw new GitHubApiError(
        `Failed to fetch repositories: ${response.statusText}`,
        response.status,
      );
    }

    return response.json() as Promise<GitHubRepoResponse[]>;
  }

  async fetchEvents(username: string): Promise<GitHubEventResponse[]> {
    const response = await fetch(
      `${this.restBaseUrl}/users/${username}/events?per_page=90`,
      {
        headers: this.getRestHeaders(),
      },
    );

    if (response.status === 404) {
      throw new GitHubUserNotFoundError(username);
    }

    if (response.status === 403) {
      const rateLimitRemaining = response.headers.get("X-RateLimit-Remaining");
      if (rateLimitRemaining === "0") {
        throw new GitHubRateLimitError();
      }
    }

    if (!response.ok) {
      throw new GitHubApiError(
        `Failed to fetch events: ${response.statusText}`,
        response.status,
      );
    }

    return response.json() as Promise<GitHubEventResponse[]>;
  }

  async fetchContributions(username: string): Promise<ContributionData> {
    const response = await fetch(this.graphqlBaseUrl, {
      method: "POST",
      headers: this.getGraphQLHeaders(),
      body: JSON.stringify({
        query: CONTRIBUTION_QUERY,
        variables: { username },
      }),
    });

    if (!response.ok) {
      throw new GitHubGraphQLError(
        `Failed to fetch contributions: ${response.statusText}`,
        response.status,
      );
    }

    const result: GraphQLResponse<ContributionsResponse> =
      await response.json();

    if (result.errors && result.errors.length > 0) {
      throw new GitHubGraphQLError(
        `GraphQL error: ${result.errors.map((e) => e.message).join(", ")}`,
        response.status,
      );
    }

    if (!result.data?.user) {
      throw new GitHubUserNotFoundError(username);
    }

    const collection = result.data.user.contributionsCollection;
    const calendar = collection.contributionCalendar;

    const activeDays = this.calculateActiveDays(calendar.weeks);
    const streaks = this.calculateStreaks(calendar.weeks);

    return {
      totalCommits: collection.totalCommitContributions,
      totalContributions: calendar.totalContributions,
      contributionCalendar: {
        weeks: calendar.weeks,
      },
      streaks,
      activeDays,
    };
  }

  async fetchLanguages(username: string): Promise<LanguageData[]> {
    const response = await fetch(this.graphqlBaseUrl, {
      method: "POST",
      headers: this.getGraphQLHeaders(),
      body: JSON.stringify({
        query: LANGUAGES_QUERY,
        variables: { username, first: 100 },
      }),
    });

    if (!response.ok) {
      throw new GitHubGraphQLError(
        `Failed to fetch languages: ${response.statusText}`,
        response.status,
      );
    }

    const result: GraphQLResponse<LanguagesResponse> = await response.json();

    if (result.errors && result.errors.length > 0) {
      throw new GitHubGraphQLError(
        `GraphQL error: ${result.errors.map((e) => e.message).join(", ")}`,
        response.status,
      );
    }

    if (!result.data?.user?.repositories?.nodes) {
      return [];
    }

    const languageBytes: Map<string, number> = new Map();

    for (const repo of result.data.user.repositories.nodes) {
      if (!repo.languages?.edges) continue;

      for (const edge of repo.languages.edges) {
        const langName = edge.node.name;
        const size = edge.size;
        const current = languageBytes.get(langName) || 0;
        languageBytes.set(langName, current + size);
      }
    }

    const sortedLanguages: LanguageData[] = Array.from(languageBytes.entries())
      .map(([language, bytes]) => ({ language, bytes }))
      .sort((a, b) => b.bytes - a.bytes)
      .slice(0, 10);

    return sortedLanguages;
  }

  private calculateActiveDays(
    weeks: Array<{ contributionDays: Array<{ contributionCount: number }> }>,
  ): number {
    let activeDays = 0;
    for (const week of weeks) {
      for (const day of week.contributionDays) {
        if (day.contributionCount > 0) {
          activeDays++;
        }
      }
    }
    return activeDays;
  }

  private calculateStreaks(
    weeks: Array<{ contributionDays: Array<{ contributionCount: number }> }>,
  ): { current: number; longest: number } {
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    const allDays = weeks.flatMap((week) => week.contributionDays);

    for (let i = 0; i < allDays.length; i++) {
      if (allDays[i].contributionCount > 0) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 0;
      }
    }

    longestStreak = Math.max(longestStreak, tempStreak);

    const lastNonZeroIndex = allDays.findLastIndex(
      (d) => d.contributionCount > 0,
    );
    if (lastNonZeroIndex !== -1) {
      for (let i = lastNonZeroIndex; i >= 0; i--) {
        if (allDays[i].contributionCount > 0) {
          currentStreak++;
        } else {
          break;
        }
      }
    }

    return { current: currentStreak, longest: longestStreak };
  }
}

export class GitHubUserNotFoundError extends Error {
  constructor(username: string) {
    super(`GitHub user not found: ${username}`);
    this.name = "GitHubUserNotFoundError";
  }
}

export class GitHubRateLimitError extends Error {
  constructor() {
    super("GitHub API rate limit exceeded");
    this.name = "GitHubRateLimitError";
  }
}

export class GitHubApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "GitHubApiError";
  }
}

export class GitHubGraphQLError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "GitHubGraphQLError";
  }
}
