import { Suspense } from "react";
import type { Metadata } from "next";
import { AppLoadingScreen } from "@/components/layout/RouteFallback";
import PlaygroundWorkspace from "@/features/playground/PlaygroundWorkspace";

export const metadata: Metadata = {
  title: "Playground IDE (Classic) — AlgoGuru",
  description:
    "The original in-browser IDE with debugger, templates, and GuruBot.",
};

export default function PlaygroundClassicPage() {
  return (
    <Suspense fallback={<AppLoadingScreen label="Loading playground" />}>
      <PlaygroundWorkspace />
    </Suspense>
  );
}
