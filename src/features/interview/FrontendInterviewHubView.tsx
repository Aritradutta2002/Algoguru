"use client";

import { useCallback, useMemo } from "react";
import {
  Atom,
  BookOpen,
  Braces,
  Component,
  Flame,
  MonitorSmartphone,
} from "lucide-react";
import {
  InterviewHubShell,
  type HubBreadcrumbItem,
  type HubFooterLink,
} from "@/components/interview/hub/InterviewHubShell";
import {
  buildPreparationSummary,
  buildStudyPlan,
  buildTopicStats,
  deriveStudyFocus,
  pickMostAsked,
  type StudyFocus,
} from "@/components/interview/hub/interviewHubData";
import {
  FRONTEND_STUDY_PLAN_WEEKS,
  FRONTEND_TOPIC_DESCRIPTIONS,
} from "@/components/interview/hub/trackHubConfigs";
import type { CurriculumTrackFilter } from "@/components/interview/java-hub/CurriculumSection";
import type { PracticeResourceItem } from "@/components/interview/java-hub/PracticeResources";
import { FRONTEND_TRACKS } from "@/data/frontend/tracks";
import {
  FRONTEND_TRACK_TOPICS,
  frontendInterviewTopics,
} from "@/data/frontendInterviewData";
import {
  getFrontendQuestionDetailPath,
  getFrontendQuestionMeta,
} from "@/data/frontendInterviewMetadata";
import { useFrontendUserState } from "@/hooks/useFrontendUserState";
import {
  getAllFrontendQuestions,
  getFrontendQuestionCountForTrack,
} from "@/lib/frontendQuestionIndex";

const QUESTION_BANK_PATH = "/interview/frontend/questions";
const MOST_ASKED_HREF = `${QUESTION_BANK_PATH}?filter=most-asked`;

const BREADCRUMBS: readonly HubBreadcrumbItem[] = [
  { label: "Interview Prep", href: "/interview" },
  { label: "Frontend" },
];

const FOOTER_LINKS: readonly HubFooterLink[] = [
  { id: "javascript", label: "JavaScript", href: "/interview/frontend/javascript" },
  { id: "react", label: "React", href: "/interview/frontend/react" },
  { id: "angular", label: "Angular", href: "/interview/frontend/angular" },
  {
    id: "frontend-questions",
    label: "Frontend Questions",
    href: "/interview/frontend/frontend-questions",
  },
  { id: "all-questions", label: "All Questions", href: QUESTION_BANK_PATH },
];

const TOPIC_TRACK_ROUTE = new Map<string, string>();
for (const track of FRONTEND_TRACKS) {
  for (const topic of FRONTEND_TRACK_TOPICS[track.id]) {
    TOPIC_TRACK_ROUTE.set(topic.id, track.route);
  }
}

function getFrontendTopicHref(topicId: string): string {
  const trackRoute = TOPIC_TRACK_ROUTE.get(topicId);
  return trackRoute
    ? `${trackRoute}?topic=${topicId}`
    : `${QUESTION_BANK_PATH}?topic=${topicId}`;
}

const TRACK_FILTERS: readonly CurriculumTrackFilter[] = [
  {
    id: "javascript",
    label: "JavaScript",
    topicIds: new Set(FRONTEND_TRACK_TOPICS.javascript.map((t) => t.id)),
  },
  {
    id: "react",
    label: "React",
    topicIds: new Set(FRONTEND_TRACK_TOPICS.react.map((t) => t.id)),
  },
  {
    id: "angular",
    label: "Angular",
    topicIds: new Set(FRONTEND_TRACK_TOPICS.angular.map((t) => t.id)),
  },
  {
    id: "frontend-questions",
    label: "Web Platform",
    topicIds: new Set(
      FRONTEND_TRACK_TOPICS["frontend-questions"].map((t) => t.id),
    ),
  },
];

export default function FrontendInterviewHubView() {
  const { doneMap, updatedAtMap, loading, toggleDone } = useFrontendUserState();
  const allQuestions = useMemo(() => getAllFrontendQuestions(), []);

  const topicStats = useMemo(
    () =>
      buildTopicStats(frontendInterviewTopics, doneMap, {
        describeTopic: (id) => FRONTEND_TOPIC_DESCRIPTIONS[id] ?? "",
        getTopicHref: getFrontendTopicHref,
        getQuestionDetailPath: getFrontendQuestionDetailPath,
        getQuestionMeta: getFrontendQuestionMeta,
      }),
    [doneMap],
  );

  const summary = useMemo(
    () => buildPreparationSummary(topicStats),
    [topicStats],
  );

  const focus: StudyFocus = useMemo(
    () =>
      loading
        ? { kind: "loading" }
        : deriveStudyFocus(topicStats, updatedAtMap, {
            ctaLabel: "Review must-know questions",
            ctaHref: MOST_ASKED_HREF,
          }),
    [loading, topicStats, updatedAtMap],
  );

  const weeks = useMemo(
    () => buildStudyPlan(topicStats, FRONTEND_STUDY_PLAN_WEEKS),
    [topicStats],
  );

  const hotQuestions = useMemo(
    () => pickMostAsked(allQuestions, getFrontendQuestionDetailPath, 6),
    [allQuestions],
  );

  const resources = useMemo<PracticeResourceItem[]>(
    () => [
      {
        id: "javascript",
        icon: Braces,
        title: "JavaScript",
        description:
          "Closures, prototypes, async patterns, the event loop and browser APIs.",
        meta: `${getFrontendQuestionCountForTrack("javascript")} questions · core language`,
        href: "/interview/frontend/javascript",
        action: "Open JavaScript",
        ariaLabel:
          "JavaScript — Closures, prototypes, async patterns, the event loop and browser APIs",
      },
      {
        id: "react",
        icon: Atom,
        title: "React",
        description:
          "Hooks, reconciliation, Fiber, state architecture, concurrent rendering and SSR.",
        meta: `${getFrontendQuestionCountForTrack("react")} questions · component model`,
        href: "/interview/frontend/react",
        action: "Open React",
        ariaLabel:
          "React — Hooks, reconciliation, Fiber, state architecture, concurrent rendering and SSR",
      },
      {
        id: "angular",
        icon: Component,
        title: "Angular",
        description:
          "Standalone architecture, signals, RxJS, DI, routing, forms and change detection.",
        meta: `${getFrontendQuestionCountForTrack("angular")} questions · enterprise SPA`,
        href: "/interview/frontend/angular",
        action: "Open Angular",
        ariaLabel:
          "Angular — Standalone architecture, signals, RxJS, DI, routing, forms and change detection",
      },
      {
        id: "frontend-questions",
        icon: MonitorSmartphone,
        title: "Frontend Interview Questions",
        description:
          "HTML, CSS, browser internals, networking, security, Core Web Vitals and system design.",
        meta: `${getFrontendQuestionCountForTrack("frontend-questions")} questions · platform breadth`,
        href: "/interview/frontend/frontend-questions",
        action: "Open Web Platform",
        ariaLabel:
          "Frontend Interview Questions — HTML, CSS, browser internals, networking, security, Core Web Vitals and system design",
      },
      {
        id: "all-questions",
        icon: BookOpen,
        title: "All frontend questions",
        description:
          "Every question across all four frontend tracks in one searchable bank.",
        meta:
          summary.totalQuestions > 0
            ? `${summary.studiedQuestions} of ${summary.totalQuestions} studied`
            : null,
        href: QUESTION_BANK_PATH,
        action: "Open question bank",
      },
      {
        id: "must-know",
        icon: Flame,
        title: "Must-know revision",
        description:
          "The very-high priority frontend questions, filtered for a fast pre-interview run.",
        meta:
          summary.mustKnowTotal > 0
            ? `${summary.mustKnowTotal} must-know questions`
            : null,
        href: MOST_ASKED_HREF,
        action: "Review must-know questions",
      },
    ],
    [summary.totalQuestions, summary.studiedQuestions, summary.mustKnowTotal],
  );

  const handleResetConfirm = useCallback(() => {
    for (const id of Object.keys(doneMap)) {
      if (doneMap[id]) void toggleDone(id);
    }
  }, [doneMap, toggleDone]);

  return (
    <InterviewHubShell
      documentTitle="Frontend Interview Preparation | AlgoGuru"
      breadcrumbs={BREADCRUMBS}
      eyebrow="Interview prep track"
      title="Frontend Interview Preparation"
      description="Study the questions frontend interviewers ask across JavaScript, React, Angular and web platform internals, in curriculum order, with diagrams and full answers."
      loading={loading}
      summary={summary}
      fourthStat={{
        label: "Must-know studied",
        value: loading
          ? "—"
          : `${summary.mustKnowStudied} of ${summary.mustKnowTotal}`,
      }}
      focus={focus}
      questionBankHref={QUESTION_BANK_PATH}
      mostAskedHref={MOST_ASKED_HREF}
      topicStats={topicStats}
      hotQuestions={hotQuestions}
      hotQuestionsDescription="The questions raised most often across JavaScript, React, Angular and web platform rounds."
      searchPlaceholder="Search topics (e.g. Event Loop, Hooks, Signals, Core Web Vitals)…"
      trackFilters={TRACK_FILTERS}
      resources={resources}
      weeks={weeks}
      resetConfig={{
        title: "Reset Frontend interview progress?",
        description:
          "This clears how far you are across the Frontend question bank. It deletes:",
        impactLines: [
          `Completion marks on ${summary.studiedQuestions} studied Frontend questions, saved in your AlgoGuru account`,
        ],
        reversibility:
          "It cannot be undone, but you can mark questions as studied again at any time. Notes and bookmarks are kept.",
        onConfirm: handleResetConfirm,
      }}
      footerNote="Frontend interview preparation — study in order, revise by priority."
      footerLinks={FOOTER_LINKS}
    />
  );
}
