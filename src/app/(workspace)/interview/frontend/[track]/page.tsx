import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageSkeleton } from "@/components/layout/RouteFallback";
import FrontendQuestionsView from "@/features/interview/FrontendQuestionsView";
import {
  FRONTEND_TRACKS,
  isFrontendTrackId,
} from "@/data/frontend/tracks";

interface TrackPageProps {
  params: Promise<{ track: string }>;
}

export async function generateMetadata({
  params,
}: TrackPageProps): Promise<Metadata> {
  const { track } = await params;
  if (!isFrontendTrackId(track)) {
    return { title: "Frontend Interview Questions | AlgoGuru" };
  }
  const definition = FRONTEND_TRACKS.find((item) => item.id === track);
  const label = definition?.title ?? "Frontend";
  return {
    title: `${label} Interview Questions | AlgoGuru`,
    description:
      definition?.description ??
      `Curated ${label} interview questions with in-depth answers, diagrams and code examples.`,
  };
}

export default async function FrontendTrackPage({ params }: TrackPageProps) {
  const { track } = await params;
  if (!isFrontendTrackId(track)) {
    redirect("/interview/frontend");
  }

  return (
    <Suspense fallback={<PageSkeleton />}>
      <FrontendQuestionsView language="frontend" trackId={track} />
    </Suspense>
  );
}
