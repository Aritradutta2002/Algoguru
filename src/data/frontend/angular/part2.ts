import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "../types";
import {
  diServicesRxjsTopic,
  diServicesRxjsMeta,
  diServicesRxjsViz,
} from "./part2-di-services-rxjs";
import {
  ngRoutingFormsTopic,
  ngRoutingFormsMeta,
  ngRoutingFormsViz,
} from "./part2-routing-forms";
import {
  ngHttpPerformanceTopic,
  ngHttpPerformanceMeta,
  ngHttpPerformanceViz,
} from "./part2-http-performance";

/**
 * Angular interview track — part 2.
 *
 * Three topics, 15 questions (5 DI & RxJS + 5 Routing & Forms + 5 HTTP &
 * Performance), completing the 32-question Angular track.
 */
export const angularTopicsPart2: InterviewTopic[] = [
  diServicesRxjsTopic,
  ngRoutingFormsTopic,
  ngHttpPerformanceTopic,
];

export const angularMetaPart2: Record<string, FrontendQuestionMeta> = {
  ...diServicesRxjsMeta,
  ...ngRoutingFormsMeta,
  ...ngHttpPerformanceMeta,
};

export const angularVisualizationsPart2: Record<string, Diagram> = {
  ...diServicesRxjsViz,
  ...ngRoutingFormsViz,
  ...ngHttpPerformanceViz,
};
