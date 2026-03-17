export enum Grade {
  A = "A",
  B = "B",
  C = "C",
  D = "D",
  F = "F",
}

export enum DimensionType {
  CONSISTENCY = "consistency",
  IMPACT = "impact",
  BREADTH = "breadth",
  DEPTH = "depth",
  COLLABORATION = "collaboration",
  PRESENTATION = "presentation",
}

export enum AdviceImpact {
  HIGH = "high",
  MEDIUM = "medium",
  LOW = "low",
}

export enum DeveloperArchetype {
  BUILDER = "The Builder",
  MAINTAINER = "Maintainer",
  EXPLORER = "Explorer",
  COLLABORATOR = "Collaborator",
  SPECIALIST = "Specialist",
  GENERALIST = "Generalist",
}

export interface ProfileData {
  name: string | null;
  bio: string | null;
  company: string | null;
  location: string | null;
  followers: number;
  following: number;
  avatar: string | null;
  created_at: string;
}

export interface RepositoryData {
  name: string;
  stars: number;
  forks: number;
  language: string | null;
  topics: string[];
  size: number;
  updated_at: string;
  is_fork: boolean;
  license: string | null;
}

export interface ContributionData {
  totalCommits: number;
  totalContributions: number;
  contributionCalendar: {
    weeks: Array<{
      contributionDays: Array<{
        date: string;
        contributionCount: number;
      }>;
    }>;
  };
  streaks: {
    current: number;
    longest: number;
  };
  activeDays: number;
}

export interface LanguageData {
  language: string;
  bytes: number;
}

export interface SocialData {
  followersCount: number;
  followingCount: number;
  starredReposCount: number;
}

export interface ActivityEvent {
  type:
    | "PushEvent"
    | "PullRequestEvent"
    | "IssuesEvent"
    | "IssueCommentEvent"
    | "CreateEvent"
    | "WatchEvent"
    | "ForkEvent"
    | "Other";
  repo: string;
  date: string;
  description: string;
}

export interface ProfileReadme {
  content: string | null;
}

export interface AnalysisInput {
  username: string;
  profile: ProfileData;
  repositories: RepositoryData[];
  contributions: ContributionData;
  languages: LanguageData[];
  social: SocialData;
  recentEvents: ActivityEvent[];
  profileReadme: ProfileReadme;
}

export interface DimensionScore {
  score: number;
  label: string;
  insight: string;
}

export interface Dimensions {
  [DimensionType.CONSISTENCY]: DimensionScore;
  [DimensionType.IMPACT]: DimensionScore;
  [DimensionType.BREADTH]: DimensionScore;
  [DimensionType.DEPTH]: DimensionScore;
  [DimensionType.COLLABORATION]: DimensionScore;
  [DimensionType.PRESENTATION]: DimensionScore;
}

export interface Advice {
  title: string;
  action: string;
  impact: AdviceImpact;
}

export interface AnalysisResult {
  overall_grade: Grade;
  overall_score: number;
  summary: string;
  dimensions: Dimensions;
  strengths: string[];
  gaps: string[];
  advice: Advice[];
  developer_archetype: DeveloperArchetype;
}
