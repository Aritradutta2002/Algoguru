"use client";

import { useCallback, useMemo } from "react";
import {
  BookOpen,
  Database,
  Dumbbell,
  Flame,
  Layers,
  Rocket,
  Tag,
  Target,
} from "lucide-react";
import {
  InterviewHubShell,
  type HubBreadcrumbItem,
  type HubFooterLink,
} from "@/components/interview/hub/InterviewHubShell";
import type { PracticeResourceItem } from "@/components/interview/java-hub/PracticeResources";
import {
  ANNOTATIONS_PATH,
  MOST_ASKED_HREF,
  PRACTICE_PATH,
  QUESTION_BANK_PATH,
  buildPreparationSummary,
  buildStudyPlan,
  buildTopicStats,
  deriveStudyFocus,
  pickMostAsked,
  type StudyFocus,
} from "@/components/interview/java-hub/javaHubData";
import { ANNOTATION_COUNT } from "@/data/backendInterview/annotations";
import { PRACTICE_PROBLEM_COUNT } from "@/data/backendInterview/practiceProblems";
import { coreJavaInterviewTopics } from "@/data/coreJavaInterviewData";
import { useBackendInterviewProgress } from "@/hooks/useBackendInterviewProgress";
import { useCoreJavaUserState } from "@/hooks/useCoreJavaUserState";
import { BACKEND_TOTAL_QUESTIONS } from "@/lib/backendQuestionIndex";
import { getAllCoreJavaQuestions } from "@/lib/coreJavaQuestionIndex";

const BREADCRUMBS: readonly HubBreadcrumbItem[] = [
  { label: "Interview Prep", href: "/interview" },
  { label: "Java", href: "/interview/java" },
  { label: "Backend" },
];

const FOOTER_LINKS: readonly HubFooterLink[] = [
  { id: "core-java-qa", label: "Core Java Q&A", href: "/interview/java/core-java-qa" },
  { id: "spring-boot", label: "Spring Boot & Backend", href: "/interview/java/spring-boot" },
  { id: "data-structure", label: "Data Structures", href: "/interview/java/data-structure" },
  { id: "system-design", label: "System Design", href: "/interview/java/system-design" },
  { id: "sql-structure", label: "SQL Questions", href: "/interview/java/sql-structure" },
];

export default function JavaInterviewHubView() {
  const { doneMap, updatedAtMap, loading, toggleDone } = useCoreJavaUserState();
  const practice = useBackendInterviewProgress();

  const topicStats = useMemo(
    () => buildTopicStats(coreJavaInterviewTopics, doneMap),
    [doneMap],
  );

  const summary = useMemo(
    () =>
      buildPreparationSummary(
        topicStats,
        practice.practiceSolvedCount,
        PRACTICE_PROBLEM_COUNT,
      ),
    [topicStats, practice.practiceSolvedCount],
  );

  const focus: StudyFocus = useMemo(
    () => (loading ? { kind: "loading" } : deriveStudyFocus(topicStats, updatedAtMap)),
    [loading, topicStats, updatedAtMap],
  );

  const weeks = useMemo(() => buildStudyPlan(topicStats), [topicStats]);
  const hotQuestions = useMemo(
    () => pickMostAsked(getAllCoreJavaQuestions(), 6),
    [],
  );
  const mustKnow = useMemo(
    () => topicStats.reduce((sum, stat) => sum + stat.mustKnow, 0),
    [topicStats],
  );

  const resources = useMemo<PracticeResourceItem[]>(
    () => [
      {
        id: "question-bank",
        icon: BookOpen,
        title: "Core Java question bank",
        description:
          "Every curriculum question with a full answer and runnable examples.",
        meta:
          summary.totalQuestions > 0
            ? `${summary.studiedQuestions} of ${summary.totalQuestions} studied`
            : null,
        href: QUESTION_BANK_PATH,
        action: "Open question bank",
      },
      {
        id: "spring-boot-bank",
        icon: Rocket,
        title: "Spring Boot and backend bank",
        description:
          "Annotations, Boot internals, concurrency, security and JWT, in depth.",
        meta:
          practice.studiedCount > 0
            ? `${practice.studiedCount} of ${BACKEND_TOTAL_QUESTIONS} studied`
            : `${BACKEND_TOTAL_QUESTIONS} questions`,
        href: "/interview/java/spring-boot/questions",
        action: "Open Spring Boot questions",
      },
      ...(summary.practiceTotal > 0
        ? [
            {
              id: "practice-labs",
              icon: Dumbbell,
              title: "Practice problems",
              description:
                "Scenario-based labs you implement before reading the solution.",
              meta: `${summary.practiceSolved} of ${summary.practiceTotal} solved`,
              href: PRACTICE_PATH,
              action: "Solve the next problem",
            },
          ]
        : []),
      {
        id: "annotations",
        icon: Tag,
        title: "Annotation reference",
        description:
          "What each annotation does and how the framework processes it internally.",
        meta: ANNOTATION_COUNT > 0 ? `${ANNOTATION_COUNT} annotations` : null,
        href: ANNOTATIONS_PATH,
        action: "Browse annotation reference",
      },
      {
        id: "must-know",
        icon: Flame,
        title: "Must-know revision",
        description:
          "The very-high priority questions, filtered for a fast pre-interview run.",
        meta: mustKnow > 0 ? `${mustKnow} must-know questions` : null,
        href: MOST_ASKED_HREF,
        action: "Review must-know questions",
      },
      {
        id: "data-structure",
        icon: Target,
        title: "Data structures",
        description:
          "The DSA patterns and Java idioms interviewers probe in screening rounds.",
        meta: null,
        href: "/interview/java/data-structure",
        action: "Open data structures",
      },
      {
        id: "system-design",
        icon: Layers,
        title: "System design",
        description:
          "Load balancing, caching, data stores and the trade-offs behind each choice.",
        meta: null,
        href: "/interview/java/system-design",
        action: "Open system design",
      },
      {
        id: "sql-structure",
        icon: Database,
        title: "SQL questions",
        description:
          "Joins, subqueries, window functions and query tuning at interview depth.",
        meta: null,
        href: "/interview/java/sql-structure",
        action: "Open SQL questions",
      },
    ],
    [
      summary.totalQuestions,
      summary.studiedQuestions,
      summary.practiceTotal,
      summary.practiceSolved,
      practice.studiedCount,
      mustKnow,
    ],
  );

  const handleResetConfirm = useCallback(() => {
    for (const id of Object.keys(doneMap)) {
      if (doneMap[id]) void toggleDone(id);
    }
  }, [doneMap, toggleDone]);

  return (
    <InterviewHubShell
      documentTitle="Java Backend Interview Preparation | AlgoGuru"
      breadcrumbs={BREADCRUMBS}
      eyebrow="Interview prep track"
      title="Java Backend Interview Preparation"
      description="Study the questions Java backend interviewers ask, in curriculum order, with full answers, practice labs and a fast revision path."
      loading={loading}
      summary={summary}
      fourthStat={
        summary.practiceTotal > 0
          ? {
              label: "Practice solved",
              value: `${summary.practiceSolved} of ${summary.practiceTotal}`,
            }
          : undefined
      }
      focus={focus}
      questionBankHref={QUESTION_BANK_PATH}
      mostAskedHref={MOST_ASKED_HREF}
      topicStats={topicStats}
      hotQuestions={hotQuestions}
      hotQuestionsDescription="The questions raised most often across Java rounds, ordered by interview priority."
      searchPlaceholder="Search topics (e.g. Collections, Threads, OOP)…"
      resources={resources}
      weeks={weeks}
      resetConfig={{
        title: "Reset Java interview progress?",
        description:
          "This clears how far you are in the Core Java question bank. It deletes:",
        impactLines: [
          `Completion marks on ${summary.studiedQuestions} studied Core Java questions, saved in your AlgoGuru account`,
        ],
        reversibility:
          "It cannot be undone, but you can mark questions as studied again at any time. Notes, bookmarks and practice-lab progress are kept.",
        onConfirm: handleResetConfirm,
      }}
      footerNote="Java backend interview preparation — study in order, revise by priority."
      footerLinks={FOOTER_LINKS}
    />
  );
}
