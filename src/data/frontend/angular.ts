import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "./types";
import {
  angularTopicsPart1,
  angularMetaPart1,
  angularVisualizationsPart1,
} from "./angular/part1";
import {
  angularTopicsPart2,
  angularMetaPart2,
  angularVisualizationsPart2,
} from "./angular/part2";

/**
 * Angular interview track.
 *
 * Authoring contract: every question id must start with `ng-`, every question
 * must have metadata, and every question should have a visualisation entry.
 */
export const angularTopics: InterviewTopic[] = [
  ...angularTopicsPart1,
  ...angularTopicsPart2,
];

export const angularQuestionMeta: Record<string, FrontendQuestionMeta> = {
  ...angularMetaPart1,
  ...angularMetaPart2,
};

export const angularVisualizations: Record<string, Diagram> = {
  ...angularVisualizationsPart1,
  ...angularVisualizationsPart2,
};
