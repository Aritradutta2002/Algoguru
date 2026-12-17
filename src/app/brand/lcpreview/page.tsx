"use client";
// TEMPORARY visual-check page. Delete after screenshots.
import { Suspense } from "react";
import { PlaygroundProvider } from "@/features/playground/workspace/PlaygroundProvider";

export default function LcPreview() {
  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <div className="flex h-12 flex-shrink-0 items-center border-b border-border bg-card px-4 text-sm font-semibold">
        AlgoGuru (stand-in navbar)
      </div>
      <div className="min-h-0 flex-1">
        <Suspense fallback={null}>
          <PlaygroundProvider />
        </Suspense>
      </div>
    </div>
  );
}
