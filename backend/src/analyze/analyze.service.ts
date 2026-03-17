import { Injectable } from "@nestjs/common";
import {
  AnalysisInput,
  ProfileData,
  RepositoryData,
  SocialData,
  ActivityEvent,
  ProfileReadme,
} from "../types/shared.js";
import {
  GitHubProfileResponse,
  GitHubRepoResponse,
  GitHubEventResponse,
} from "../services/github-rest.service.js";
import { GitHubGraphQLData } from "../services/github-graphql.service.js";

export interface RawGitHubData {
  username: string;
  rest: {
    profile: GitHubProfileResponse;
    repositories: GitHubRepoResponse[];
    events: GitHubEventResponse[];
  };
  graphql: GitHubGraphQLData;
}

@Injectable()
export class AnalyzeService {
  normalizeToAnalysisInput(rawData: RawGitHubData): AnalysisInput {
    const { username, rest, graphql } = rawData;

    const profile = this.normalizeProfile(rest.profile);
    const repositories = this.normalizeRepositories(rest.repositories);
    const contributions = graphql.contributions;
    const languages = graphql.languages;
    const social = this.normalizeSocial(rest.profile);
    const recentEvents = this.normalizeEvents(rest.events);
    const profileReadme: ProfileReadme = { content: null };

    return {
      username,
      profile,
      repositories,
      contributions,
      languages,
      social,
      recentEvents,
      profileReadme,
    };
  }

  private normalizeProfile(profile: GitHubProfileResponse): ProfileData {
    return {
      name: profile.name ?? null,
      bio: profile.bio ?? null,
      company: profile.company ?? null,
      location: profile.location ?? null,
      followers: profile.followers,
      following: profile.following,
      avatar: profile.avatar_url ?? null,
      created_at: profile.created_at,
    };
  }

  private normalizeRepositories(
    repos: GitHubRepoResponse[],
  ): RepositoryData[] {
    if (!repos || repos.length === 0) {
      return [];
    }

    return repos
      .filter((repo) => !repo.private)
      .slice(0, 100)
      .map((repo) => ({
        name: repo.name,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        language: repo.language ?? null,
        topics: repo.topics ?? [],
        size: repo.size,
        updated_at: repo.updated_at,
        is_fork: repo.fork,
        license: repo.license?.key ?? null,
      }));
  }

  private normalizeSocial(profile: GitHubProfileResponse): SocialData {
    return {
      followersCount: profile.followers,
      followingCount: profile.following,
      starredReposCount: 0,
    };
  }

  private normalizeEvents(events: GitHubEventResponse[]): ActivityEvent[] {
    if (!events || events.length === 0) {
      return [];
    }

    return events.slice(0, 90).map((event) => {
      let type: ActivityEvent["type"] = "Other";
      let description = "";

      switch (event.type) {
        case "PushEvent":
          type = "PushEvent";
          const commits = (event.payload as { commits?: Array<{ message: string }> })
            .commits?.length ?? 0;
          description = `Pushed ${commits} commit${commits !== 1 ? "s" : ""}`;
          break;
        case "PullRequestEvent":
          type = "PullRequestEvent";
          const action = (event.payload as { action?: string }).action ?? "";
          description = `${action} pull request`;
          break;
        case "IssuesEvent":
          type = "IssuesEvent";
          const issueAction = (event.payload as { action?: string }).action ?? "";
          description = `${issueAction} issue`;
          break;
        case "IssueCommentEvent":
          type = "IssueCommentEvent";
          description = "Commented on issue";
          break;
        case "CreateEvent":
          type = "CreateEvent";
          const refType = (event.payload as { ref_type?: string }).ref_type ?? "";
          description = `Created ${refType}`;
          break;
        case "WatchEvent":
          type = "WatchEvent";
          description = "Starred repository";
          break;
        case "ForkEvent":
          type = "ForkEvent";
          description = "Forked repository";
          break;
        default:
          description = event.type;
      }

      return {
        type,
        repo: event.repo.name,
        date: event.created_at,
        description,
      };
    });
  }
}
