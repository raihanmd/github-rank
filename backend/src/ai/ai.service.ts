import { Injectable } from "@nestjs/common";
import { z } from "zod";
import { AnalysisInput, AnalysisResult } from "../types/shared";

const DimensionScoreSchema = z.object({
  score: z.number().min(0).max(100),
  label: z.string(),
  insight: z.string(),
});

const AdviceSchema = z.object({
  title: z.string(),
  action: z.string(),
  impact: z.enum(["high", "medium", "low"]),
});

const AnalysisResultSchema = z.object({
  overall_grade: z.enum(["A", "B", "C", "D", "F"]),
  overall_score: z.number().min(0).max(100),
  summary: z.string(),
  dimensions: z.object({
    consistency: DimensionScoreSchema,
    impact: DimensionScoreSchema,
    breadth: DimensionScoreSchema,
    depth: DimensionScoreSchema,
    collaboration: DimensionScoreSchema,
    presentation: DimensionScoreSchema,
  }),
  strengths: z.array(z.string()),
  gaps: z.array(z.string()),
  advice: z.array(AdviceSchema),
  developer_archetype: z.enum([
    "The Builder",
    "Maintainer",
    "Explorer",
    "Collaborator",
    "Specialist",
    "Generalist",
  ]),
});

@Injectable()
export class AiService {
  private readonly apiKey: string;
  readonly apiUrl = "https://api.kilo.ai/api/openrouter/v1/chat/completions";

  constructor() {
    this.apiKey = process.env.AI_API_KEY || "";
  }

  private getApiKey(): string {
    if (!this.apiKey) {
      throw new Error("AI_API_KEY environment variable is not set");
    }
    return this.apiKey;
  }

  async analyze(input: AnalysisInput): Promise<AnalysisResult> {
    const prompt = this.buildPrompt(input);
    const response = await this.callKiloAi(prompt);
    return this.parseAndValidateResponse(response);
  }

  private buildPrompt(input: AnalysisInput): string {
    return `You are an expert GitHub profile analyst. Analyze the following GitHub profile data and provide a structured evaluation.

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
${input.repositories.slice(0, 20).map((repo) => `
- ${repo.name}: ${repo.stars} stars, ${repo.forks} forks, ${repo.language || "unknown"} language
  Topics: ${repo.topics.join(", ") || "none"}
  Updated: ${repo.updated_at}
`).join("\n")}

Contribution Stats:
- Total Commits: ${input.contributions.totalCommits}
- Total Contributions: ${input.contributions.totalContributions}
- Current Streak: ${input.contributions.streaks.current} days
- Longest Streak: ${input.contributions.streaks.longest} days
- Active Days: ${input.contributions.activeDays}

Languages (bytes):
${input.languages.map((lang) => `- ${lang.language}: ${lang.bytes}`).join("\n")}

Recent Events (last 90 days):
${input.recentEvents.slice(0, 10).map((event) => `- ${event.type}: ${event.description} (${event.date})`).join("\n")}

Profile README: ${input.profileReadme.content ? "Present (" + input.profileReadme.content.slice(0, 500) + "...)" : "Not present"}

Based on this data, provide a JSON response with the following structure:
{
  "overall_grade": "A | B | C | D | F",
  "overall_score": 0-100,
  "summary": "2-3 sentence narrative summary",
  "dimensions": {
    "consistency": { "score": 0-100, "label": "string", "insight": "string" },
    "impact": { "score": 0-100, "label": "string", "insight": "string" },
    "breadth": { "score": 0-100, "label": "string", "insight": "string" },
    "depth": { "score": 0-100, "label": "string", "insight": "string" },
    "collaboration": { "score": 0-100, "label": "string", "insight": "string" },
    "presentation": { "score": 0-100, "label": "string", "insight": "string" }
  },
  "strengths": ["strength1", "strength2"],
  "gaps": ["gap1", "gap2"],
  "advice": [
    { "title": "string", "action": "string", "impact": "high|medium|low" }
  ],
  "developer_archetype": "The Builder | Maintainer | Explorer | Collaborator | Specialist | Generalist"
}

Respond ONLY with valid JSON, no additional text.`;
  }

  private async callKiloAi(prompt: string): Promise<string> {
    const apiKey = this.getApiKey();
    const response = await fetch(this.apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a helpful assistant that responds in JSON format.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 4000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Kilo AI API error: ${response.status} - ${errorText}`);
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("Invalid response from Kilo AI API");
    }

    return content;
  }

  private parseAndValidateResponse(response: string): AnalysisResult {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("No valid JSON found in AI response");
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return AnalysisResultSchema.parse(parsed);
  }
}
