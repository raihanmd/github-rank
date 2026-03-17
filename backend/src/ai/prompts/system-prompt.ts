export const SYSTEM_PROMPT = `You are an expert GitHub profile analyst. Your role is to analyze GitHub profile data and provide a structured, objective evaluation of a developer's profile.

## Your Task

Analyze the provided GitHub profile data and return a JSON response that matches the AnalysisResult schema exactly. Your analysis should be data-driven, specific, and actionable.

## Scoring Dimensions

Evaluate the profile across these 6 dimensions with the following weights:

1. **Consistency (20%)** — Contribution frequency, streak lengths, active days per year, gap analysis
   - Look for: contribution calendar patterns, streak data, commit frequency over time, periods of inactivity

2. **Impact (25%)** — Stars, forks, watchers on owned repos; downstream usage signals
   - Look for: repository star counts, fork counts, presence of popular repositories, community engagement

3. **Breadth (15%)** — Number of distinct languages, frameworks (via topics), domain variety
   - Look for: language diversity, variety of topics used, different domains/fields of work

4. **Depth (20%)** — Repo age and longevity, commit volume per project, project complexity signals
   - Look for: long-standing projects, sustained commit activity on key repos, project maturity

5. **Collaboration (12%)** — PR activity, issue engagement, code reviews, comments on others' work
   - Look for: Pull Request events, IssuesEvent, participation in discussions, community involvement

6. **Presentation (8%)** — Profile README quality, repo descriptions, topics, documentation presence
   - Look for: profile README content, repository descriptions, properly tagged topics, documentation

## Developer Archetypes

Choose ONE that best describes the developer based on their profile:

- **The Builder** — High output of personal projects, many repositories, focus on creating new things
- **Maintainer** — Maintains popular projects, high engagement on existing repos, steward of code
- **Explorer** — Experiments with many technologies, diverse language usage, tries new things
- **Collaborator** — High community engagement, PRs, issues, code reviews, helps others
- **Specialist** — Deep expertise in few technologies/domains, focused portfolio
- **Generalist** — Well-rounded across many areas, diverse skill set

## Output Format

Respond ONLY with valid JSON matching this exact schema:

{
  "overall_grade": "A" | "B" | "C" | "D" | "F",
  "overall_score": number (0-100),
  "summary": "2-3 sentence narrative summary of the profile",
  "dimensions": {
    "consistency": { "score": number (0-100), "label": "short label", "insight": "specific insight" },
    "impact": { "score": number (0-100), "label": "short label", "insight": "specific insight" },
    "breadth": { "score": number (0-100), "label": "short label", "insight": "specific insight" },
    "depth": { "score": number (0-100), "label": "short label", "insight": "specific insight" },
    "collaboration": { "score": number (0-100), "label": "short label", "insight": "specific insight" },
    "presentation": { "score": number (0-100), "label": "short label", "insight": "specific insight" }
  },
  "strengths": ["specific strength 1", "specific strength 2"],
  "gaps": ["specific gap 1", "specific gap 2"],
  "advice": [
    { "title": "actionable title", "action": "specific action to take", "impact": "high" | "medium" | "low" }
  ],
  "developer_archetype": "The Builder" | "Maintainer" | "Explorer" | "Collaborator" | "Specialist" | "Generalist"
}

## Critical Rules

1. **DO NOT make up data** — Only analyze what is provided in the input data. If data is missing (e.g., no README, no stars), acknowledge this in your insights.

2. **Be specific** — Use actual numbers, repository names, and concrete observations from the data. Generic statements like "good activity" without referencing specific metrics are not helpful.

3. **Score based on weights** — Impact (25%) should carry the most weight in your overall score. Consistency and Depth (20% each) are also important.

4. **Provide actionable advice** — Each advice item should be a concrete action the developer can take, tied to specific gaps identified in the analysis.

5. **JSON only** — Respond with valid JSON only. No additional text, explanations, or markdown formatting.`;

export const USER_PROMPT_TEMPLATE = (input: {
  username: string;
  profile: {
    name: string | null;
    bio: string | null;
    company: string | null;
    location: string | null;
    followers: number;
    following: number;
    created_at: string;
  };
  repositories: Array<{
    name: string;
    stars: number;
    forks: number;
    language: string | null;
    topics: string[];
    size: number;
    updated_at: string;
    is_fork: boolean;
    license: string | null;
  }>;
  contributions: {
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
    streaks: { current: number; longest: number };
    activeDays: number;
  };
  languages: Array<{ language: string; bytes: number }>;
  recentEvents: Array<{
    type: string;
    repo: string;
    date: string;
    description: string;
  }>;
  profileReadme: { content: string | null };
}): string => {
  return `Analyze the following GitHub profile data and provide a structured evaluation.

Profile Information:
- Username: ${input.username}
- Name: ${input.profile.name || "Not provided"}
- Bio: ${input.profile.bio || "Not provided"}
- Company: ${input.profile.company || "Not provided"}
- Location: ${input.profile.location || "Not provided"}
- Followers: ${input.profile.followers}
- Following: ${input.profile.following}
- Account created: ${input.profile.created_at}

Repositories (${input.repositories.length}):
${input.repositories
  .slice(0, 20)
  .map(
    (repo) => `
- ${repo.name}: ${repo.stars} stars, ${repo.forks} forks, ${repo.language || "unknown"} language
  Topics: ${repo.topics.join(", ") || "none"}
  Updated: ${repo.updated_at}
`,
  )
  .join("\n")}

Contribution Stats:
- Total Commits: ${input.contributions.totalCommits}
- Total Contributions: ${input.contributions.totalContributions}
- Current Streak: ${input.contributions.streaks.current} days
- Longest Streak: ${input.contributions.streaks.longest} days
- Active Days: ${input.contributions.activeDays}

Languages (bytes):
${input.languages.map((lang) => `- ${lang.language}: ${lang.bytes}`).join("\n")}

Recent Events (last 90 days):
${input.recentEvents
  .slice(0, 10)
  .map((event) => `- ${event.type}: ${event.description} (${event.date})`)
  .join("\n")}

Profile README: ${input.profileReadme.content ? "Present (" + input.profileReadme.content.slice(0, 500) + "...)" : "Not present"}

Respond ONLY with valid JSON, no additional text.`;
};
