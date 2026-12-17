import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "../types";
import {
  fundamentalsAQuestions,
  fundamentalsAMeta,
  fundamentalsAVisualizations,
} from "./part1-fundamentals-a";
import {
  fundamentalsBQuestions,
  fundamentalsBMeta,
  fundamentalsBVisualizations,
} from "./part1-fundamentals-b";
import {
  fundamentalsCQuestions,
  fundamentalsCMeta,
  fundamentalsCVisualizations,
} from "./part1-fundamentals-c";
import {
  hooksAQuestions,
  hooksAMeta,
  hooksAVisualizations,
} from "./part1-hooks-a";
import {
  hooksBQuestions,
  hooksBMeta,
  hooksBVisualizations,
} from "./part1-hooks-b";
import {
  hooksCQuestions,
  hooksCMeta,
  hooksCVisualizations,
} from "./part1-hooks-c";

export const reactTopicsPart1: InterviewTopic[] = [
  {
    id: "react-fundamentals",
    title: "React Fundamentals & Reconciliation",
    icon: "⚛️",
    questions: [
      ...fundamentalsAQuestions,
      ...fundamentalsBQuestions,
      ...fundamentalsCQuestions,
    ],
  },
  {
    id: "react-hooks",
    title: "Hooks, Effects & Lifecycles",
    icon: "🪝",
    questions: [
      ...hooksAQuestions,
      ...hooksBQuestions,
      ...hooksCQuestions,
    ],
  },
];

export const reactMetaPart1: Record<string, FrontendQuestionMeta> = {
  ...fundamentalsAMeta,
  ...fundamentalsBMeta,
  ...fundamentalsCMeta,
  ...hooksAMeta,
  ...hooksBMeta,
  ...hooksCMeta,
};

export const reactVisualizationsPart1: Record<string, Diagram> = {
  ...fundamentalsAVisualizations,
  ...fundamentalsBVisualizations,
  ...fundamentalsCVisualizations,
  ...hooksAVisualizations,
  ...hooksBVisualizations,
  ...hooksCVisualizations,
};
