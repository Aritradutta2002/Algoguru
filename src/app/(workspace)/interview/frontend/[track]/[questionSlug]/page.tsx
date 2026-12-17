import type { Metadata } from "next";
import { redirect } from "next/navigation";
import FrontendQuestionDetailView from "@/features/interview/FrontendQuestionDetailView";
import {
  FRONTEND_TRACKS,
  isFrontendTrackId,
} from "@/data/frontend/tracks";
import { getFrontendQuestionBySlug } from "@/lib/frontendQuestionIndex";

interface QuestionDetailPageProps {
  params: Promise<{ track: string; questionSlug: string }>;
}

export async function generateMetadata({
  params,
}: QuestionDetailPageProps): Promise<Metadata> {
  const { track, questionSlug } = await params;
  if (!isFrontendTrackId(track)) {
    return { title: "Frontend Interview Question | AlgoGuru" };
  }
  const entry = getFrontendQuestionBySlug(track, questionSlug);
  const trackTitle =
    FRONTEND_TRACKS.find((item) => item.id === track)?.title ?? "Frontend";
  if (!entry) {
    return { title: `${trackTitle} Interview Question | AlgoGuru` };
  }
  const plainAnswer = entry.question.answer.replace(/[#*`>\[\]_]/g, " ");
  return {
    title: `${entry.question.question} — ${trackTitle} Interview | AlgoGuru`,
    description: (
      entry.question.explanation ||
      entry.question.answer ||
      entry.question.question
    )
      .slice(0, 155)
      .trim(),
    keywords: [
      trackTitle,
      "frontend interview",
      entry.topic.title,
      ...(entry.meta.tags ?? []),
    ],
    openGraph: {
      title: entry.question.question,
      description: plainAnswer.slice(0, 200).trim(),
      type: "article",
    },
  };
}

export default async function FrontendQuestionDetailPage({
  params,
}: QuestionDetailPageProps) {
  const { track, questionSlug } = await params;
  if (!isFrontendTrackId(track)) {
    redirect("/interview/frontend");
  }
  return (
    <FrontendQuestionDetailView trackId={track} questionSlug={questionSlug} />
  );
}
