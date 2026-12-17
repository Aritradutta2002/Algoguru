import type { InterviewQuestion, InterviewTopic } from "@/data/coreJavaInterviewData";

export type FrontendTrackId =
  | "javascript"
  | "angular"
  | "react"
  | "frontend-questions";

export type Difficulty = "easy" | "medium" | "hard";
export type InterviewPriority = "low" | "medium" | "high" | "very-high";

export interface FrontendQuestionMeta {
  slug?: string;
  difficulty?: Difficulty;
  priority?: InterviewPriority;
  tags?: string[];
  relatedQuestionIds?: string[];
  estimatedReadMinutes?: number;
  frontendVersions?: string[];
}

export interface FrontendTrackDefinition {
  id: FrontendTrackId;
  title: string;
  shortTitle: string;
  description: string;
  route: string;
  icon: string;
  accent: string;
}

export interface FrontendTrackData extends FrontendTrackDefinition {
  topics: InterviewTopic[];
  meta: Record<string, FrontendQuestionMeta>;
}

export type { InterviewQuestion, InterviewTopic };

export function slugifyFrontend(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
