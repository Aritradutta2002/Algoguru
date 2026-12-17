"use client";

import { FrontendQuestionAnswer } from "@/components/interview/FrontendQuestionAnswer";
import {
  FrontendVisualizationBlock,
  hasFrontendVisualization,
} from "@/components/interview/FrontendVisualizationBlock";
import { getFrontendTrack } from "@/data/frontend/tracks";
import type { FrontendTrackId } from "@/data/frontend/types";
import { getFrontendTopicsByTrack } from "@/data/frontendInterviewData";
import { getFrontendQuestionDetailPath } from "@/data/frontendInterviewMetadata";
import { useFrontendBookmarks } from "@/hooks/useFrontendBookmarks";
import { useFrontendUserState } from "@/hooks/useFrontendUserState";
import {
  getAdjacentFrontendQuestions,
  getFrontendQuestionById,
  getFrontendQuestionBySlug,
} from "@/lib/frontendQuestionIndex";
import {
  LanguageQuestionDetailView,
  type LanguageDetailEntry,
} from "./LanguageQuestionDetailView";

export default function FrontendQuestionDetailView({
  trackId,
  questionSlug,
}: {
  trackId: FrontendTrackId;
  questionSlug: string;
}) {
  const { isBookmarked, toggleBookmark } = useFrontendBookmarks();
  const {
    doneMap,
    toggleDone,
    isUpserting,
    loading: userStateLoading,
    readingSectionMap,
    saveReadingSection,
  } = useFrontendUserState();

  const track = getFrontendTrack(trackId);
  const trackTopics = getFrontendTopicsByTrack(trackId);

  return (
    <LanguageQuestionDetailView
      language="frontend"
      questionSlug={questionSlug}
      defaultLanguageSlug="frontend"
      languageLabel={track.title}
      codeLanguage="javascript"
      listPath={`/interview/frontend/${trackId}`}
      parentBreadcrumb={{ label: "Frontend", href: "/interview/frontend" }}
      topics={trackTopics}
      showFollowUps
      renderAnswer={(answer) => <FrontendQuestionAnswer content={answer} />}
      getEntryBySlug={(slug) =>
        getFrontendQuestionBySlug(trackId, slug) as
          | LanguageDetailEntry
          | undefined
      }
      getEntryById={(id) =>
        getFrontendQuestionById(id) as unknown as
          | LanguageDetailEntry
          | undefined
      }
      getAdjacent={(id) =>
        getAdjacentFrontendQuestions(trackId, id) as unknown as {
          previous?: LanguageDetailEntry;
          next?: LanguageDetailEntry;
        }
      }
      getDetailPath={getFrontendQuestionDetailPath}
      hasVisualization={hasFrontendVisualization}
      renderVisualization={(id) => <FrontendVisualizationBlock questionId={id} />}
      renderVersionBadges={(entry) => {
        const versions = (
          entry.meta as LanguageDetailEntry["meta"] & {
            frontendVersions?: string[];
          }
        ).frontendVersions;
        return versions?.map((version) => (
          <span
            key={version}
            className="inline-flex items-center px-2 py-0.5 rounded-md border text-xs font-medium font-mono bg-obsidian-elevated text-muted-foreground border-obsidian-border"
          >
            {version}
          </span>
        ));
      }}
      isBookmarked={isBookmarked}
      toggleBookmark={toggleBookmark}
      doneMap={doneMap}
      toggleDone={toggleDone}
      isUpserting={isUpserting}
      userStateLoading={userStateLoading}
      readingSectionMap={readingSectionMap}
      saveReadingSection={saveReadingSection}
    />
  );
}
