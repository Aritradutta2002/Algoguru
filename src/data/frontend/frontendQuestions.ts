import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "./types";
import {
  feTopicsPart1,
  feMetaPart1,
  feVisualizationsPart1,
} from "./fe/part1";
import {
  feTopicsPart2,
  feMetaPart2,
  feVisualizationsPart2,
} from "./fe/part2";

/**
 * General frontend interview track: HTML, CSS, browser internals, networking,
 * security, performance, and frontend system design.
 *
 * Authoring contract: every question id must start with `fe-`, every question
 * must have metadata, and every question should have a visualisation entry.
 */
export const frontendQuestionsTopics: InterviewTopic[] = [
  ...feTopicsPart1,
  ...feTopicsPart2,
];

export const frontendQuestionsMeta: Record<string, FrontendQuestionMeta> = {
  ...feMetaPart1,
  ...feMetaPart2,
};

export const frontendQuestionsVisualizations: Record<string, Diagram> = {
  ...feVisualizationsPart1,
  ...feVisualizationsPart2,
};
