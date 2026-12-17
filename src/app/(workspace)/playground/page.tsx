import { Suspense } from "react";
import type { Metadata } from "next";
import { AppLoadingScreen } from "@/components/layout/RouteFallback";
import { PlaygroundProvider } from "@/features/playground/workspace/PlaygroundProvider";

export const metadata: Metadata = {
  title: "DSA Practice Workspace — AlgoGuru",
  description:
    "Read DSA problems, write solutions in Java, Python or C++, run them against test cases, and track your progress.",
};

export default function PlaygroundPage() {
  return (
    <Suspense fallback={<AppLoadingScreen label="Loading workspace" />}>
      <PlaygroundProvider />
    </Suspense>
  );
}
