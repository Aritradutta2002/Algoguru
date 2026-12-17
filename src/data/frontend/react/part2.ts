import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "../types";
import {
  reactStateQuestions,
  reactStateMeta,
  reactStateVisualizations,
} from "./part2-state";
import {
  reactFiberPerformanceTopic,
  reactFiberPerformanceMeta,
  reactFiberPerformanceViz,
} from "./part2-performance";
import {
  reactSsrRscTopic,
  reactSsrRscMeta,
  reactSsrRscVisualizations,
} from "./part2-ssr-rsc";

export const reactTopicsPart2: InterviewTopic[] = [
  reactStateQuestions,
  reactFiberPerformanceTopic,
  reactSsrRscTopic,
];

export const reactMetaPart2: Record<string, FrontendQuestionMeta> = {
  ...reactStateMeta,
  ...reactFiberPerformanceMeta,
  ...reactSsrRscMeta,
};

export const reactVisualizationsPart2: Record<string, Diagram> = {
  ...reactStateVisualizations,
  ...reactFiberPerformanceViz,
  ...reactSsrRscVisualizations,
};
