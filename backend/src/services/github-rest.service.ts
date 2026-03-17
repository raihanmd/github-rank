import { Injectable } from "@nestjs/common";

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

@Injectable()
export class GitHubRestService {
  private readonly baseUrl = "https://api.github.com";

  constructor() {}

  private get token(): string | undefined {
    return process.env.GITHUB_TOKEN;
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      Accept: "application/vnd.github.v3+json",
    };
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }
    return headers;
  }

  async fetchUserData(username: string): Promise<GitHubUserData> {
    const [profile, repositories, events] = await Promise.all([
      this.fetchProfile(username),
      this.fetchRepositories(username),
      this.fetchEvents(username),
    ]);

    return {
      profile,
      repositories,
      events,
    };
  }

  async fetchProfile(username: string): Promise<GitHubProfileResponse> {
    const response = await fetch(`${this.baseUrl}/users/${username}`, {
      headers: this.getHeaders(),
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
      `${this.baseUrl}/users/${username}/repos?per_page=${perPage}&page=${page}&sort=updated`,
      {
        headers: this.getHeaders(),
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
      `${this.baseUrl}/users/${username}/events?per_page=90`,
      {
        headers: this.getHeaders(),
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
