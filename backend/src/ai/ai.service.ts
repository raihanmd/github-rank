import { Injectable } from "@nestjs/common";
import { z } from "zod";
import { AnalysisInput, AnalysisResult } from "../types/shared";
import { SYSTEM_PROMPT, USER_PROMPT_TEMPLATE } from "./prompts/system-prompt";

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
    const { system, user } = this.buildPrompt(input);
    const response = await this.callKiloAi(system, user);
    return this.parseAndValidateResponse(response);
  }

  private buildPrompt(input: AnalysisInput): { system: string; user: string } {
    return {
      system: SYSTEM_PROMPT,
      user: USER_PROMPT_TEMPLATE(input),
    };
  }

  private async callKiloAi(systemPrompt: string, userPrompt: string): Promise<string> {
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
            content: systemPrompt,
          },
          {
            role: "user",
            content: userPrompt,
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
