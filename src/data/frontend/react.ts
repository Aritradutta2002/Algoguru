import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "./types";
import {
  reactTopicsPart1,
  reactMetaPart1,
  reactVisualizationsPart1,
} from "./react/part1";
import {
  reactTopicsPart2,
  reactMetaPart2,
  reactVisualizationsPart2,
} from "./react/part2";

/**
 * React interview track.
 *
 * Authoring contract: every question id must start with `react-`, every question
 * must have metadata, and every question should have a visualisation entry.
 */
export const reactTopics: InterviewTopic[] = [
  ...reactTopicsPart1,
  ...reactTopicsPart2,
];

export const reactQuestionMeta: Record<string, FrontendQuestionMeta> = {
  ...reactMetaPart1,
  ...reactMetaPart2,
};

export const reactVisualizations: Record<string, Diagram> = {
  ...reactVisualizationsPart1,
  ...reactVisualizationsPart2,
};
