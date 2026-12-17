/**
 * Pure derivation layer for the Java Interview Hub (`/interview/java`).
 *
 * Delegates shared calculations to `src/components/interview/hub/interviewHubData.ts`
 * while keeping Java's curriculum descriptions, 4-week plan, and paths intact.
 */
import type { InterviewTopic } from "@/data/coreJavaInterviewData";
import {
  JAVA_QUESTION_BASE_PATH,
  getCoreJavaQuestionDetailPath,
  getCoreJavaQuestionMeta,
} from "@/data/coreJavaInterviewMetadata";
import type { IndexedCoreJavaQuestion } from "@/lib/coreJavaQuestionIndex";
import { BACKEND_PRACTICE_PATH } from "@/lib/backendQuestionIndex";
import {
  buildPreparationSummary,
  buildStudyPlan as buildGenericStudyPlan,
  buildTopicStats as buildGenericTopicStats,
  clampPercent,
  deriveStudyFocus as deriveGenericStudyFocus,
  percentOf,
  pickMostAsked as pickGenericMostAsked,
  topicActionLabel,
  topicActionName,
  type HotQuestion,
  type PreparationSummary,
  type StudyFocus,
  type StudyPlanWeek,
  type StudyWeekDefinition,
  type TopicProgressState,
  type TopicQuestionRef,
  type TopicStat,
} from "@/components/interview/hub/interviewHubData";

export {
  buildPreparationSummary,
  clampPercent,
  percentOf,
  topicActionLabel,
  topicActionName,
  type HotQuestion,
  type PreparationSummary,
  type StudyFocus,
  type StudyPlanWeek,
  type StudyWeekDefinition,
  type TopicProgressState,
  type TopicQuestionRef,
  type TopicStat,
};

const TOPIC_DESCRIPTIONS: Record<string, string> = {
  "java-platform":
    "Platform independence, bytecode, the JDK, JVM and JRE split, and how class loading works.",
  "wrapper-classes":
    "Wrapper classes and why they exist, autoboxing, and implicit versus explicit casting.",
  strings:
    "String immutability, the string pool, concatenation cost, and StringBuilder versus StringBuffer.",
  "oop-basics":
    "Objects and classes, inheritance, constructors, equals and hashCode, and abstract classes versus interfaces.",
  "advanced-oop":
    "Polymorphism, encapsulation, coupling and cohesion, inner and anonymous classes, and a safe Singleton.",
  modifiers:
    "Access modifiers and visibility across packages and subclasses, plus final, static and volatile.",
  "conditions-loops":
    "if and switch behaviour, fall-through and default placement, loop semantics and output puzzles.",
  "exception-handling":
    "Why exception handling exists, checked versus unchecked exceptions, and try-with-resources.",
  miscellaneous:
    "Arrays, enums, varargs and asserts, initializer blocks, garbage collection and serialization.",
  collections:
    "Collection interfaces and implementations, list and set behaviour, and HashMap's internal working.",
  "advanced-collections":
    "Initial capacity and load factor, fail-fast iterators, and synchronized versus concurrent collections.",
  generics:
    "Generic classes and methods, type-parameter restrictions, and bounded types with extends and super.",
  multithreading:
    "Thread lifecycle and synchronization, deadlock, and coordination with join, wait and notify.",
  "functional-streams":
    "Lambdas and functional interfaces, and stream pipelines from intermediate to terminal operations.",
  "new-features":
    "The language changes in Java 5, 6, 7 and 8 that come up in interviews.",
};

export function describeTopic(topicId: string): string {
  return TOPIC_DESCRIPTIONS[topicId] ?? "";
}

export function topicHref(topicId: string): string {
  return `${JAVA_QUESTION_BASE_PATH}?topic=${topicId}`;
}

export const MOST_ASKED_HREF = `${JAVA_QUESTION_BASE_PATH}?filter=most-asked`;
export const QUESTION_BANK_PATH = JAVA_QUESTION_BASE_PATH;
export const PRACTICE_PATH = BACKEND_PRACTICE_PATH;
export const ANNOTATIONS_PATH = "/interview/java/spring-boot/annotations";
export const BACKEND_BANK_PATH = "/interview/java/spring-boot/questions";

export function buildTopicStats(
  topics: InterviewTopic[],
  doneMap: Readonly<Record<string, boolean>>,
): TopicStat[] {
  return buildGenericTopicStats(topics, doneMap, {
    describeTopic,
    getTopicHref: topicHref,
    getQuestionDetailPath: getCoreJavaQuestionDetailPath,
    getQuestionMeta: getCoreJavaQuestionMeta,
  });
}

export function deriveStudyFocus(
  stats: TopicStat[],
  updatedAtMap: Readonly<Record<string, string>> = {},
): StudyFocus {
  return deriveGenericStudyFocus(stats, updatedAtMap, {
    ctaLabel: "Solve the next problem",
    ctaHref: PRACTICE_PATH,
  });
}

export const STUDY_PLAN_WEEKS: StudyWeekDefinition[] = [
  {
    id: "week-1",
    label: "Week 1",
    focus: "Language fundamentals",
    topicIds: ["java-platform", "wrapper-classes", "strings", "oop-basics"],
    outcome:
      "You can explain the platform and the object model, and answer the String, equals and hashCode questions that open most Java rounds.",
  },
  {
    id: "week-2",
    label: "Week 2",
    focus: "Object model and control flow",
    topicIds: ["advanced-oop", "modifiers", "conditions-loops", "exception-handling"],
    outcome:
      "You can reason about polymorphism, modifier visibility and control-flow rules, and handle exception handling under follow-up pressure.",
  },
  {
    id: "week-3",
    label: "Week 3",
    focus: "Everyday APIs and collections",
    topicIds: ["miscellaneous", "collections"],
    outcome:
      "You can pick the right collection with a complexity argument and answer the array, enum, GC and serialization questions that come with it.",
  },
  {
    id: "week-4",
    label: "Week 4",
    focus: "Advanced collections, concurrency and modern Java",
    topicIds: [
      "advanced-collections",
      "generics",
      "multithreading",
      "functional-streams",
      "new-features",
    ],
    outcome:
      "You can defend concurrent-collection choices, explain generics bounds and erasure, and talk through threads, lambdas and streams.",
  },
];

export function buildStudyPlan(stats: TopicStat[]): StudyPlanWeek[] {
  return buildGenericStudyPlan(stats, STUDY_PLAN_WEEKS);
}

export function pickMostAsked(
  entries: IndexedCoreJavaQuestion[],
  limit = 6,
): HotQuestion[] {
  return pickGenericMostAsked(entries, getCoreJavaQuestionDetailPath, limit);
}
