"use client";

import { memo } from "react";
import { DiagramRenderer } from "@/components/DiagramRenderer";
import { frontendVisualizations } from "@/data/frontendVisualizations";
import { FrontendInteractiveVisualizer } from "./FrontendInteractiveVisualizer";

interface FrontendVisualizationBlockProps {
  questionId: string;
}

/**
 * Renders the scoped visualisation for a frontend question when one exists.
 * Falls back to null for simple definition questions.
 */
export const FrontendVisualizationBlock = memo(function FrontendVisualizationBlock({
  questionId,
}: FrontendVisualizationBlockProps) {
  const diagram = frontendVisualizations[questionId];
  if (!diagram) return null;

  return (
    <section
      aria-label={`Visualization: ${diagram.title}`}
      className="cjd-viz-section space-y-4"
    >
      <FrontendInteractiveVisualizer questionId={questionId} />
      <DiagramRenderer diagram={diagram} />
    </section>
  );
});

export function hasFrontendVisualization(questionId: string): boolean {
  return questionId in frontendVisualizations;
}
