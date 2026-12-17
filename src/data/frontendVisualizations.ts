import type { Diagram } from "./recursionContent";
import { javascriptVisualizations } from "./frontend/javascript";
import { angularVisualizations } from "./frontend/angular";
import { reactVisualizations } from "./frontend/react";
import { frontendQuestionsVisualizations } from "./frontend/frontendQuestions";

/**
 * Visual explanations for the frontend interview tracks, keyed by question id.
 * Rendered by the shared DiagramRenderer (flow / layers / hierarchy /
 * table-visual / graph).
 */
export const frontendVisualizations: Record<string, Diagram> = {
  ...javascriptVisualizations,
  ...angularVisualizations,
  ...reactVisualizations,
  ...frontendQuestionsVisualizations,
};
