import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "../types";
import {
  htmlAccessibilityMeta,
  htmlAccessibilityTopic,
  htmlAccessibilityViz,
} from "./part1-topic1";
import { cssLayoutMeta, cssLayoutTopic, cssLayoutViz } from "./part1-topic2";
import {
  browserRenderingMeta,
  browserRenderingTopic,
  browserRenderingViz,
} from "./part1-topic3";

/**
 * General frontend track, part 1: HTML & accessibility, CSS layout, and
 * browser internals. 19 questions, each with metadata and a visualisation.
 */
export const feTopicsPart1: InterviewTopic[] = [
  htmlAccessibilityTopic,
  cssLayoutTopic,
  browserRenderingTopic,
];

export const feMetaPart1: Record<string, FrontendQuestionMeta> = {
  ...htmlAccessibilityMeta,
  ...cssLayoutMeta,
  ...browserRenderingMeta,
};

export const feVisualizationsPart1: Record<string, Diagram> = {
  ...htmlAccessibilityViz,
  ...cssLayoutViz,
  ...browserRenderingViz,
};
