"use client";

import { useMemo } from "react";
import { Network } from "lucide-react";
import {
  frontendInterviewTopics,
  getFrontendTopicsByTrack,
} from "@/data/frontendInterviewData";
import { getFrontendQuestionDetailPath } from "@/data/frontendInterviewMetadata";
import { FRONTEND_TRACKS, getFrontendTrack } from "@/data/frontend/tracks";
import type { FrontendTrackId } from "@/data/frontend/types";
import {
  FrontendVisualizationBlock,
  hasFrontendVisualization,
} from "@/components/interview/FrontendVisualizationBlock";
import { FrontendQuestionAnswer } from "@/components/interview/FrontendQuestionAnswer";
import { useFrontendBookmarks } from "@/hooks/useFrontendBookmarks";
import { useFrontendUserState } from "@/hooks/useFrontendUserState";
import {
  getAllFrontendQuestions,
  getFrontendQuestionCountForTrack,
  getFrontendQuestionsByTrack,
  getFrontendTotalQuestionCount,
} from "@/lib/frontendQuestionIndex";
import {
  LanguageQuestionsView,
  type LanguageQuestionEntry,
} from "./LanguageQuestionsView";

export default function FrontendQuestionsView({
  language = "frontend",
  trackId,
}: {
  language?: string;
  trackId?: FrontendTrackId;
}) {
  const { doneMap, notesMap, upsertingId, toggleDone, saveNote, deleteNote } =
    useFrontendUserState();
  const { isBookmarked, toggleBookmark, bookmarkedIds } = useFrontendBookmarks();

  const topics = useMemo(
    () => (trackId ? getFrontendTopicsByTrack(trackId) : frontendInterviewTopics),
    [trackId],
  );
  const allQuestions = useMemo(
    () =>
      (trackId
        ? getFrontendQuestionsByTrack(trackId)
        : getAllFrontendQuestions()) as unknown as LanguageQuestionEntry[],
    [trackId],
  );

  const track = trackId ? getFrontendTrack(trackId) : undefined;
  const languageLabel = track?.title ?? "Frontend";
  const pageTitle = track
    ? `${track.title} Interview Questions | AlgoGuru`
    : "Frontend Interview Questions | AlgoGuru";
  const trackLinks = useMemo(
    () => [
      {
        id: "all",
        label: "All Tracks",
        href: "/interview/frontend/questions",
        count: getFrontendTotalQuestionCount(),
        active: !trackId,
      },
      ...FRONTEND_TRACKS.map((item) => ({
        id: item.id,
        label: item.shortTitle === "Frontend" ? "Frontend Questions" : item.shortTitle,
        href: item.route,
        count: getFrontendQuestionCountForTrack(item.id),
        active: trackId === item.id,
      })),
    ],
    [trackId],
  );

  return (
    <LanguageQuestionsView
      language={language}
      defaultLanguageSlug="frontend"
      languageLabel={languageLabel}
      pageTitle={pageTitle}
      codeLanguage="javascript"
      pdfTitle={`${languageLabel} Interview Notes`}
      pdfFilename={`${languageLabel.replace(/\s+/g, "-")}-Notes.pdf`}
      topics={topics}
      allQuestions={allQuestions}
      doneMap={doneMap}
      notesMap={notesMap}
      upsertingId={upsertingId}
      toggleDone={toggleDone}
      saveNote={saveNote}
      deleteNote={deleteNote}
      isBookmarked={isBookmarked}
      toggleBookmark={toggleBookmark}
      bookmarkedIds={bookmarkedIds}
      getDetailPath={getFrontendQuestionDetailPath}
      renderAnswer={(answer) => <FrontendQuestionAnswer content={answer} />}
      hasVisualization={hasFrontendVisualization}
      renderVisualization={(id) => <FrontendVisualizationBlock questionId={id} />}
      trackLinks={trackLinks}
      parentBreadcrumb={track ? { label: "Frontend", href: "/interview/frontend" } : undefined}
      renderExtraMeta={(entry: LanguageQuestionEntry) => (
        <>
          {hasFrontendVisualization(entry.question.id) && (
            <span className="hidden sm:inline-flex items-center gap-1 text-[0.625rem] font-semibold text-info bg-info/10 px-2 py-0.5 rounded-full">
              <Network size={10} /> Visual
            </span>
          )}
        </>
      )}
    />
  );
}
