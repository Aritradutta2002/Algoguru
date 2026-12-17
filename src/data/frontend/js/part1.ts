import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "../types";

import {
  jsFundamentalsMeta,
  jsFundamentalsTopic,
  jsFundamentalsVisualizations,
} from "./topic1-fundamentals";
import {
  jsScopeClosuresMeta,
  jsScopeClosuresTopic,
  jsScopeClosuresVisualizations,
} from "./topic2-scope-closures";
import {
  jsObjectsPrototypesMeta,
  jsObjectsPrototypesTopic,
  jsObjectsPrototypesVisualizations,
} from "./topic3-objects-prototypes";

/**
 * JavaScript track, part 1: fundamentals, scope/closures and objects/prototypes.
 * Each topic file owns its questions, metadata and diagrams; this module only
 * aggregates them behind the three names the track index expects.
 */
export const jsTopicsPart1: InterviewTopic[] = [
  jsFundamentalsTopic,
  jsScopeClosuresTopic,
  jsObjectsPrototypesTopic,
];

export const jsMetaPart1: Record<string, FrontendQuestionMeta> = {
  ...jsFundamentalsMeta,
  ...jsScopeClosuresMeta,
  ...jsObjectsPrototypesMeta,
};

export const jsVisualizationsPart1: Record<string, Diagram> = {
  ...jsFundamentalsVisualizations,
  ...jsScopeClosuresVisualizations,
  ...jsObjectsPrototypesVisualizations,
};
