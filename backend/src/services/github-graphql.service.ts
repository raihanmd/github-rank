import { Injectable } from "@nestjs/common";
import { ContributionData, LanguageData } from "../types/shared.js";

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

export interface GitHubGraphQLData {
  contributions: ContributionData;
  languages: LanguageData[];
}

@Injectable()
export class GitHubGraphQLService {
  private readonly baseUrl = "https://api.github.com/graphql";

  constructor() {}

  private get token(): string | undefined {
    return process.env.GITHUB_TOKEN;
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }
    return headers;
  }

  async fetchGraphQLData(username: string): Promise<GitHubGraphQLData> {
    const [contributions, languages] = await Promise.all([
      this.fetchContributions(username),
      this.fetchLanguages(username),
    ]);

    return {
      contributions,
      languages,
    };
  }

  async fetchContributions(username: string): Promise<ContributionData> {
    const response = await fetch(this.baseUrl, {
      method: "POST",
      headers: this.getHeaders(),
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
    const response = await fetch(this.baseUrl, {
      method: "POST",
      headers: this.getHeaders(),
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

export class GitHubGraphQLError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "GitHubGraphQLError";
  }
}

export class GitHubUserNotFoundError extends Error {
  constructor(username: string) {
    super(`GitHub user not found: ${username}`);
    this.name = "GitHubUserNotFoundError";
  }
}
