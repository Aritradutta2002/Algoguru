import { FRONTEND_TRACKS } from "./frontend/tracks";
import type { FrontendTrackId, InterviewTopic } from "./frontend/types";
import { javascriptTopics } from "./frontend/javascript";
import { angularTopics } from "./frontend/angular";
import { reactTopics } from "./frontend/react";
import { frontendQuestionsTopics } from "./frontend/frontendQuestions";

export const FRONTEND_TRACK_TOPICS: Record<FrontendTrackId, InterviewTopic[]> = {
  javascript: javascriptTopics,
  angular: angularTopics,
  react: reactTopics,
  "frontend-questions": frontendQuestionsTopics,
};

export const frontendInterviewTopics: InterviewTopic[] = FRONTEND_TRACKS.flatMap(
  (track) => FRONTEND_TRACK_TOPICS[track.id],
);

const TOPIC_BY_ID = new Map<string, InterviewTopic>(
  frontendInterviewTopics.map((topic) => [topic.id, topic]),
);

export function getFrontendTopicsByTrack(trackId: FrontendTrackId): InterviewTopic[] {
  return FRONTEND_TRACK_TOPICS[trackId];
}

export function getFrontendTopicById(topicId: string): InterviewTopic | undefined {
  return TOPIC_BY_ID.get(topicId);
}

export function getTotalFrontendQuestionCount(): number {
  return frontendInterviewTopics.reduce(
    (sum, topic) => sum + topic.questions.length,
    0,
  );
}

export function getFrontendTrackQuestionCount(trackId: FrontendTrackId): number {
  return FRONTEND_TRACK_TOPICS[trackId].reduce(
    (sum, topic) => sum + topic.questions.length,
    0,
  );
}

export function getFrontendTopicCount(): number {
  return frontendInterviewTopics.length;
}

export function getFrontendTrackTopicCount(trackId: FrontendTrackId): number {
  return FRONTEND_TRACK_TOPICS[trackId].length;
}
