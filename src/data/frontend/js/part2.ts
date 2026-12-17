import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "../types";

import {
  jsMetaPart2Async,
  jsTopicsPart2Async,
  jsVisualizationsPart2Async,
} from "./part2-async";
import {
  jsMetaPart2Functions,
  jsTopicsPart2Functions,
  jsVisualizationsPart2Functions,
} from "./part2-functions";
import {
  jsMetaPart2Browser,
  jsTopicsPart2Browser,
  jsVisualizationsPart2Browser,
} from "./part2-browser";

export const jsTopicsPart2: InterviewTopic[] = [
  ...jsTopicsPart2Async,
  ...jsTopicsPart2Functions,
  ...jsTopicsPart2Browser,
];

export const jsMetaPart2: Record<string, FrontendQuestionMeta> = {
  ...jsMetaPart2Async,
  ...jsMetaPart2Functions,
  ...jsMetaPart2Browser,
};

export const jsVisualizationsPart2: Record<string, Diagram> = {
  ...jsVisualizationsPart2Async,
  ...jsVisualizationsPart2Functions,
  ...jsVisualizationsPart2Browser,
};
