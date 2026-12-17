import type { InterviewQuestion } from "@/data/coreJavaInterviewData";
import { FRONTEND_TRACK_TOPICS } from "./frontendInterviewData";
import type {
  FrontendQuestionMeta,
  FrontendTrackId,
} from "./frontend/types";
import { slugifyFrontend } from "./frontend/types";
import { javascriptQuestionMeta } from "./frontend/javascript";
import { angularQuestionMeta } from "./frontend/angular";
import { reactQuestionMeta } from "./frontend/react";
import { frontendQuestionsMeta } from "./frontend/frontendQuestions";

export type { FrontendQuestionMeta, FrontendTrackId };

export const FRONTEND_QUESTION_META: Record<string, FrontendQuestionMeta> =
  Object.assign(
    {},
    javascriptQuestionMeta,
    angularQuestionMeta,
    reactQuestionMeta,
    frontendQuestionsMeta,
  );

const QUESTION_TRACK = new Map<string, FrontendTrackId>();
for (const [trackId, topics] of Object.entries(FRONTEND_TRACK_TOPICS) as [
  FrontendTrackId,
  typeof FRONTEND_TRACK_TOPICS[FrontendTrackId],
][]) {
  for (const topic of topics) {
    for (const question of topic.questions) {
      QUESTION_TRACK.set(question.id, trackId);
    }
  }
}

export function getFrontendQuestionMeta(id: string): FrontendQuestionMeta {
  return FRONTEND_QUESTION_META[id] ?? {};
}

export function getFrontendQuestionSlug(question: InterviewQuestion): string {
  const meta = FRONTEND_QUESTION_META[question.id];
  if (meta?.slug) return meta.slug;
  return slugifyFrontend(question.question);
}

export function getFrontendQuestionTrackId(
  questionId: string,
): FrontendTrackId | undefined {
  return QUESTION_TRACK.get(questionId);
}

export function getFrontendQuestionDetailPath(question: InterviewQuestion): string {
  const trackId = getFrontendQuestionTrackId(question.id);
  const slug = getFrontendQuestionSlug(question);
  if (!trackId) {
    return `/interview/frontend/questions/${slug}`;
  }
  return `/interview/frontend/${trackId}/${slug}`;
}
