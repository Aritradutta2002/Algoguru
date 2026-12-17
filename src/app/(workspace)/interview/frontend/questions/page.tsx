import { Suspense } from "react";
import type { Metadata } from "next";
import { PageSkeleton } from "@/components/layout/RouteFallback";
import FrontendQuestionsView from "@/features/interview/FrontendQuestionsView";

export const metadata: Metadata = {
  title: "Frontend Interview Questions | AlgoGuru",
  description:
    "All frontend interview questions across JavaScript, React, Angular and general browser, CSS, performance, security and system design topics with detailed answers and visuals.",
};

export default function FrontendQuestionsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <FrontendQuestionsView language="frontend" />
    </Suspense>
  );
}
