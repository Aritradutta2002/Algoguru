import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "./types";
import {
  jsTopicsPart1,
  jsMetaPart1,
  jsVisualizationsPart1,
} from "./js/part1";
import {
  jsTopicsPart2,
  jsMetaPart2,
  jsVisualizationsPart2,
} from "./js/part2";

/**
 * JavaScript interview track.
 *
 * Authoring contract: every question id must start with `js-`, every question
 * must have metadata, and every question should have a visualisation entry.
 */
export const javascriptTopics: InterviewTopic[] = [
  ...jsTopicsPart1,
  ...jsTopicsPart2,
];

export const javascriptQuestionMeta: Record<string, FrontendQuestionMeta> = {
  ...jsMetaPart1,
  ...jsMetaPart2,
};

export const javascriptVisualizations: Record<string, Diagram> = {
  ...jsVisualizationsPart1,
  ...jsVisualizationsPart2,
};
