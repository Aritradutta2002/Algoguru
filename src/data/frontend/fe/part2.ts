import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "../types";
import {
  feTopicsNetwork,
  feMetaNetwork,
  feVisualizationsNetwork,
} from "./part2-network";
import {
  feTopicsPerformance,
  feMetaPerformance,
  feVisualizationsPerformance,
} from "./part2-performance";
import {
  feTopicsSystemDesign,
  feMetaSystemDesign,
  feVisualizationsSystemDesign,
} from "./part2-system-design";

/**
 * General frontend track, part 2: network & security, performance & Core Web
 * Vitals, and frontend system design. 19 questions total.
 */
export const feTopicsPart2: InterviewTopic[] = [
  ...feTopicsNetwork,
  ...feTopicsPerformance,
  ...feTopicsSystemDesign,
];

export const feMetaPart2: Record<string, FrontendQuestionMeta> = {
  ...feMetaNetwork,
  ...feMetaPerformance,
  ...feMetaSystemDesign,
};

export const feVisualizationsPart2: Record<string, Diagram> = {
  ...feVisualizationsNetwork,
  ...feVisualizationsPerformance,
  ...feVisualizationsSystemDesign,
};
