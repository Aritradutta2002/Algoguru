import type { InterviewQuestion, InterviewTopic } from "@/data/coreJavaInterviewData";
import {
  FRONTEND_TRACK_TOPICS,
  frontendInterviewTopics,
} from "@/data/frontendInterviewData";
import {
  getFrontendQuestionMeta,
  getFrontendQuestionSlug,
  type FrontendQuestionMeta,
  type FrontendTrackId,
} from "@/data/frontendInterviewMetadata";

export interface IndexedFrontendQuestion {
  question: InterviewQuestion;
  topic: InterviewTopic;
  trackId: FrontendTrackId;
  index: number;
  slug: string;
  meta: FrontendQuestionMeta;
}

const TRACK_ORDER: FrontendTrackId[] = [
  "javascript",
  "angular",
  "react",
  "frontend-questions",
];

function buildTrackIndex(trackId: FrontendTrackId): IndexedFrontendQuestion[] {
  const index: IndexedFrontendQuestion[] = [];
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();
  let position = 0;

  for (const topic of FRONTEND_TRACK_TOPICS[trackId]) {
    for (const question of topic.questions) {
      if (seenIds.has(question.id)) {
        console.warn(
          `[frontendQuestionIndex] Duplicate id "${question.id}" in ${trackId}.`,
        );
        continue;
      }
      const slug = getFrontendQuestionSlug(question);
      if (seenSlugs.has(slug)) {
        console.warn(
          `[frontendQuestionIndex] Duplicate slug "${slug}" for "${question.id}".`,
        );
      }
      seenIds.add(question.id);
      seenSlugs.add(slug);
      index.push({
        question,
        topic,
        trackId,
        index: position,
        slug,
        meta: getFrontendQuestionMeta(question.id),
      });
      position += 1;
    }
  }

  return index;
}

export const frontendTrackQuestionIndex: Record<
  FrontendTrackId,
  IndexedFrontendQuestion[]
> = {
  javascript: buildTrackIndex("javascript"),
  angular: buildTrackIndex("angular"),
  react: buildTrackIndex("react"),
  "frontend-questions": buildTrackIndex("frontend-questions"),
};

let globalPosition = 0;
export const frontendQuestionIndex: IndexedFrontendQuestion[] = TRACK_ORDER.flatMap(
  (trackId) =>
    frontendTrackQuestionIndex[trackId].map((entry) => ({
      ...entry,
      index: globalPosition++,
    })),
);

const byId = new Map<string, IndexedFrontendQuestion>(
  frontendQuestionIndex.map((entry) => [entry.question.id, entry]),
);

const byTrackSlug = new Map<string, IndexedFrontendQuestion>();
for (const entries of Object.values(frontendTrackQuestionIndex)) {
  for (const entry of entries) {
    byTrackSlug.set(`${entry.trackId}:${entry.slug}`, entry);
  }
}

export function getAllFrontendQuestions(): IndexedFrontendQuestion[] {
  return frontendQuestionIndex;
}

export function getFrontendQuestionsByTrack(
  trackId: FrontendTrackId,
): IndexedFrontendQuestion[] {
  return frontendTrackQuestionIndex[trackId];
}

export function getFrontendQuestionById(
  id: string,
): IndexedFrontendQuestion | undefined {
  return byId.get(id);
}

export function getFrontendQuestionBySlug(
  trackId: FrontendTrackId,
  slug: string,
): IndexedFrontendQuestion | undefined {
  return byTrackSlug.get(`${trackId}:${slug}`);
}

export function getAdjacentFrontendQuestions(
  trackId: FrontendTrackId,
  id: string,
): { previous?: IndexedFrontendQuestion; next?: IndexedFrontendQuestion } {
  const entries = frontendTrackQuestionIndex[trackId];
  const entry = entries.find((candidate) => candidate.question.id === id);
  if (!entry) return {};
  return {
    previous: entries[entry.index - 1],
    next: entries[entry.index + 1],
  };
}

export function getFrontendTopicCountForTrack(trackId: FrontendTrackId): number {
  return FRONTEND_TRACK_TOPICS[trackId].length;
}

export function getFrontendQuestionCountForTrack(trackId: FrontendTrackId): number {
  return frontendTrackQuestionIndex[trackId].length;
}

export function getFrontendTotalQuestionCount(): number {
  return frontendQuestionIndex.length;
}

export function getFrontendTotalTopicCount(): number {
  return frontendInterviewTopics.length;
}
