"use client";

import { memo, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Dumbbell,
  FileText,
  Filter,
  Flame,
  Tag,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SearchInput } from "@/components/ui/search-input";
import { CodeBlock } from "@/components/CodeBlock";
import { BackendAnswer } from "@/components/interview/BackendAnswer";
import {
  DifficultyBadge,
  PriorityBadge,
} from "@/components/interview/CoreJavaBadges";
import { getPracticeProblemsForTopic } from "@/data/backendInterview/practiceProblems";
import { useBackendInterviewProgress } from "@/hooks/useBackendInterviewProgress";
import {
  BACKEND_ANNOTATIONS_PATH,
  BACKEND_BASE_PATH,
  BACKEND_PRACTICE_PATH,
  BACKEND_QUESTIONS_PATH,
  BACKEND_TOTAL_QUESTIONS,
  backendQuestionIndex,
  backendTopicStats,
  searchBackendQuestions,
  type IndexedBackendQuestion,
} from "@/lib/backendQuestionIndex";
import { scrollPageToTop } from "@/lib/scrollUtils";
import { cn } from "@/lib/utils";
import "@/styles/core-java-interview.css";

type QuickFilter =
  | "all"
  | "must-know"
  | "easy"
  | "medium"
  | "hard"
  | "bookmarked"
  | "studied"
  | "unstudied";

const QUICK_FILTERS: { id: QuickFilter; label: string; isHot?: boolean }[] = [
  { id: "all", label: "All" },
  { id: "must-know", label: "Must know", isHot: true },
  { id: "easy", label: "Easy" },
  { id: "medium", label: "Medium" },
  { id: "hard", label: "Hard" },
  { id: "bookmarked", label: "Bookmarked" },
  { id: "studied", label: "Studied" },
  { id: "unstudied", label: "Not studied" },
];

type InlineView = "answer" | "code" | null;

interface CardProps {
  entry: IndexedBackendQuestion;
  studied: boolean;
  bookmarked: boolean;
  view: InlineView;
  onToggleStudied: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onToggleView: (id: string, view: Exclude<InlineView, null>) => void;
}

const QuestionCard = memo(function QuestionCard({
  entry,
  studied,
  bookmarked,
  view,
  onToggleStudied,
  onToggleBookmark,
  onToggleView,
}: CardProps) {
  const { question, meta, topic, number, slug } = entry;

  return (
    <Card
      className={cn(
        "cjq-qcard relative overflow-hidden rounded-[0.875rem] border shadow-none transition-colors",
        studied
          ? "cjq-qcard--done border-success/35 bg-success/5"
          : view
            ? "cjq-qcard--active border-primary/45 bg-card"
            : "border-border bg-card hover:border-primary/35",
      )}
    >
      {view && !studied && (
        <div
          className="absolute left-0 top-0 bottom-0 w-1 bg-primary"
          aria-hidden="true"
        />
      )}

      <div className="p-5 md:p-6">
        <div className="flex items-start gap-4">
          <Button
            variant="bare"
            size="bare"
            type="button"
            onClick={() => onToggleStudied(question.id)}
            aria-pressed={studied}
            aria-label={studied ? "Mark as not studied" : "Mark as studied"}
            className={cn(
              "mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
              studied
                ? "border-success bg-success text-success-foreground"
                : "border-border bg-background hover:border-success/60 hover:bg-success/10",
            )}
          >
            {studied && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
          </Button>

          <div className="min-w-0 flex-1">
            <div className="mb-2.5 flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs font-medium text-muted-foreground tabular-nums">
                Q{number}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <span aria-hidden="true">{topic.icon}</span> {topic.shortTitle}
              </span>
              <DifficultyBadge difficulty={meta.difficulty} />
              {(meta.priority === "very-high" || meta.priority === "high") && (
                <PriorityBadge priority={meta.priority} />
              )}
              {meta.versions?.map((v) => (
                <Badge
                  key={v}
                  variant="outline"
                  className="rounded-full border-info/25 bg-info/10 px-2 py-0.5 text-xs font-medium text-info"
                >
                  {v}
                </Badge>
              ))}
              {studied && (
                <Badge className="rounded-full border-transparent bg-success/10 text-xs font-medium text-success">
                  Studied
                </Badge>
              )}
            </div>

            <Link
              href={`${BACKEND_QUESTIONS_PATH}/${slug}`}
              className="group/title block"
            >
              <h3
                className={cn(
                  "font-display text-lg md:text-xl font-semibold leading-snug tracking-tight mb-2 transition-colors group-hover/title:text-primary",
                  studied ? "text-muted-foreground" : "text-foreground",
                )}
              >
                {question.question}
              </h3>
            </Link>

            {meta.tags?.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-1.5">
                {meta.tags.slice(0, 5).map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="rounded-md border-border px-2 py-0.5 text-xs font-normal text-muted-foreground"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-4">
              <Button
                type="button"
                variant={view === "answer" ? "accent" : "outline"}
                size="sm"
                onClick={() => onToggleView(question.id, "answer")}
                aria-expanded={view === "answer"}
                className="max-sm:min-h-11"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                {view === "answer" ? "Hide answer" : "Quick Answer"}
              </Button>
              {question.code && (
                <Button
                  type="button"
                  variant={view === "code" ? "accent" : "outline"}
                  size="sm"
                  onClick={() => onToggleView(question.id, "code")}
                  aria-expanded={view === "code"}
                  className="max-sm:min-h-11"
                >
                  <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {view === "code" ? "Hide code" : "Example"}
                </Button>
              )}

              <div className="flex-1" />

              <Button
                variant="bare"
                size="bare"
                type="button"
                onClick={() => onToggleBookmark(question.id)}
                aria-label={bookmarked ? "Remove bookmark" : "Bookmark"}
                className={cn(
                  "rounded-lg border border-transparent p-2 transition-colors max-sm:min-h-11 max-sm:min-w-11",
                  bookmarked
                    ? "text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Bookmark
                  className={cn("h-4 w-4", bookmarked && "fill-current")}
                />
              </Button>

              <Button
                asChild
                variant="ghost"
                size="sm"
                className="max-sm:min-h-11 text-muted-foreground hover:text-foreground"
              >
                <Link href={`${BACKEND_QUESTIONS_PATH}/${slug}`}>
                  Read <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {view && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <div className="border-t border-border/60 bg-muted/25 p-5 md:p-6">
              {view === "answer" ? (
                <>
                  <div className="cjq-doc-box">
                    <BackendAnswer answer={question.answer} />
                  </div>
                  <div className="mt-4 rounded-xl border border-primary/20 bg-[var(--ag-tint)] p-4">
                    <p className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
                      Interviewer is testing
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-foreground">
                      {question.explanation}
                    </p>
                  </div>
                </>
              ) : (
                <div className="rounded-xl overflow-hidden border border-border">
                  <CodeBlock
                    surface="reader"
                    title={`${question.id} · example`}
                    language={question.codeLanguage ?? "java"}
                    code={question.code ?? ""}
                  />
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
});

export default function BackendQuestionsView({
  language: languageProp,
}: {
  language?: string;
}) {
  const params = useParams<{ language?: string }>();
  const language = languageProp ?? params.language ?? "java";
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const progress = useBackendInterviewProgress();

  const topicParam = searchParams.get("topic") ?? "all";
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [quickFilter, setQuickFilter] = useState<QuickFilter>("all");
  const [openViews, setOpenViews] = useState<Record<string, InlineView>>({});
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    document.title = "Spring Boot & Backend Interview Questions | AlgoGuru";
    return () => {
      document.title = "AlgoGuru";
    };
  }, []);

  const setTopic = useCallback(
    (topicId: string) => {
      const next = new URLSearchParams(searchParams.toString());
      if (topicId === "all") next.delete("topic");
      else next.set("topic", topicId);
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      scrollPageToTop(document.getElementById("backend-questions-root"));
    },
    [pathname, router, searchParams],
  );

  const toggleView = useCallback(
    (id: string, view: Exclude<InlineView, null>) => {
      setOpenViews((current) => ({
        ...current,
        [id]: current[id] === view ? null : view,
      }));
    },
    [],
  );

  const filtered = useMemo(() => {
    let entries = backendQuestionIndex;

    if (topicParam !== "all") {
      entries = entries.filter((e) => e.topic.id === topicParam);
    }

    switch (quickFilter) {
      case "must-know":
        entries = entries.filter((e) => e.meta.priority === "very-high");
        break;
      case "easy":
      case "medium":
      case "hard":
        entries = entries.filter((e) => e.meta.difficulty === quickFilter);
        break;
      case "bookmarked":
        entries = entries.filter((e) =>
          progress.bookmarkedIds.has(e.question.id),
        );
        break;
      case "studied":
        entries = entries.filter((e) => progress.studiedIds.has(e.question.id));
        break;
      case "unstudied":
        entries = entries.filter(
          (e) => !progress.studiedIds.has(e.question.id),
        );
        break;
      default:
        break;
    }

    return searchBackendQuestions(query, entries);
  }, [
    topicParam,
    quickFilter,
    query,
    progress.bookmarkedIds,
    progress.studiedIds,
  ]);

  const activeTopic = backendTopicStats.find((s) => s.topic.id === topicParam);
  const relatedPractice =
    topicParam !== "all" ? getPracticeProblemsForTopic(topicParam) : [];

  const progressPct =
    BACKEND_TOTAL_QUESTIONS > 0
      ? Math.round((progress.studiedIds.size / BACKEND_TOTAL_QUESTIONS) * 100)
      : 0;
  const hasActiveFilters =
    topicParam !== "all" || quickFilter !== "all" || query.trim() !== "";

  return (
    <div
      id="backend-questions-root"
      className="cjq-list-root cjq-page min-h-screen flex flex-col"
    >
      <header className="cjq-reader-bar shrink-0">
        <div className="mx-auto w-full max-w-[1400px] px-4 md:px-6">
          <div className="py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 md:gap-4 min-w-0">
              <Link
                href={BACKEND_BASE_PATH}
                aria-label="Go back"
                className="cjq-toolbar-btn group flex items-center justify-center w-9 h-9 rounded-lg border shrink-0 max-sm:min-h-11 max-sm:min-w-11"
              >
                <ArrowLeft
                  size={16}
                  className="text-muted-foreground group-hover:text-primary"
                />
              </Link>
              <div className="min-w-0">
                <nav
                  aria-label="Breadcrumb"
                  className="hidden md:flex items-center gap-1 text-xs text-muted-foreground font-mono mb-0.5"
                >
                  <Link href="/interview" className="hover:text-primary transition-colors">
                    Interview Prep
                  </Link>
                  <ChevronRight size={10} aria-hidden="true" />
                  <Link
                    href={`/interview/${language}`}
                    className="capitalize hover:text-primary transition-colors"
                  >
                    {language}
                  </Link>
                  <ChevronRight size={10} aria-hidden="true" />
                  <Link
                    href={BACKEND_BASE_PATH}
                    className="hover:text-primary transition-colors"
                  >
                    Spring Boot &amp; Backend
                  </Link>
                  <ChevronRight size={10} aria-hidden="true" />
                  <span className="font-medium text-foreground">Questions</span>
                </nav>
                <h1 className="cjq-list-title text-lg md:text-xl font-semibold tracking-tight truncate">
                  {activeTopic ? (
                    activeTopic.topic.title
                  ) : (
                    <>
                      Spring Boot &amp; Backend{" "}
                      <span className="text-primary">Q&amp;A</span>
                    </>
                  )}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 md:gap-3 flex-wrap justify-end shrink-0">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="cjq-toolbar-btn gap-1.5 min-h-[36px] max-sm:min-h-11 hidden sm:inline-flex"
              >
                <Link href={BACKEND_ANNOTATIONS_PATH}>
                  <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                  Annotations
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                size="sm"
                className="cjq-toolbar-btn gap-1.5 min-h-[36px] max-sm:min-h-11 hidden sm:inline-flex"
              >
                <Link href={BACKEND_PRACTICE_PATH}>
                  <Dumbbell className="h-3.5 w-3.5" aria-hidden="true" />
                  Practice lab
                </Link>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowFilters((v) => !v)}
                aria-expanded={showFilters}
                className={cn(
                  "cjq-toolbar-btn gap-1.5 min-h-[36px] max-sm:min-h-11",
                  showFilters && "border-primary/40 bg-[var(--ag-tint)] text-primary",
                )}
              >
                <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                Topics
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform",
                    showFilters && "rotate-180",
                  )}
                />
              </Button>
            </div>
          </div>

          <div
            className="cjq-progress"
            role="progressbar"
            aria-label="Overall progress"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </header>

      <div className="cjq-toolbar-divider shrink-0 px-4 md:px-6 border-b">
        <div className="mx-auto w-full max-w-[1400px] flex flex-col gap-2 py-2.5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-1 overflow-x-auto cjq-scrollbar-hide">
            {QUICK_FILTERS.map((option) => (
              <Button
                variant="bare"
                size="bare"
                key={option.id}
                type="button"
                onClick={() => setQuickFilter(option.id)}
                aria-pressed={quickFilter === option.id}
                className="cjq-filter-tab"
              >
                {option.isHot && (
                  <Flame size={13} className="text-warning" aria-hidden="true" />
                )}
                {option.label}
              </Button>
            ))}
            <span className="cjq-filter-count whitespace-nowrap shrink-0 ml-2 tabular-nums">
              {filtered.length} question{filtered.length === 1 ? "" : "s"}
              {topicParam !== "all" && activeTopic
                ? ` in ${activeTopic.topic.shortTitle}`
                : ""}
            </span>
            {hasActiveFilters && (
              <Button
                variant="bare"
                size="bare"
                type="button"
                onClick={() => {
                  setQuery("");
                  setQuickFilter("all");
                  setTopic("all");
                }}
                className="cjq-filter-reset shrink-0 ml-1"
              >
                <X size={12} aria-hidden="true" /> Reset filters
              </Button>
            )}
          </div>

          <SearchInput
            size="default"
            shape="pill"
            role="searchbox"
            value={query}
            onValueChange={setQuery}
            placeholder="Search questions, tags, ids…"
            aria-label="Search backend interview questions"
            containerClassName="w-full md:w-64 lg:w-72 shrink-0"
          />
        </div>

        <AnimatePresence initial={false}>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-border/60"
            >
              <div className="cjh-filter-pills py-3">
                <Button
                  variant="bare"
                  size="bare"
                  type="button"
                  onClick={() => setTopic("all")}
                  aria-pressed={topicParam === "all"}
                  className={cn(
                    "cjh-filter-pill",
                    topicParam === "all" && "cjh-filter-pill--active",
                  )}
                >
                  All topics ({BACKEND_TOTAL_QUESTIONS})
                </Button>
                {backendTopicStats.map((stat) => (
                  <Button
                    variant="bare"
                    size="bare"
                    key={stat.topic.id}
                    type="button"
                    onClick={() => setTopic(stat.topic.id)}
                    aria-pressed={topicParam === stat.topic.id}
                    className={cn(
                      "cjh-filter-pill",
                      topicParam === stat.topic.id && "cjh-filter-pill--active",
                    )}
                  >
                    <span aria-hidden="true">{stat.topic.icon}</span>{" "}
                    {stat.topic.shortTitle}{" "}
                    <span className="font-mono opacity-75">({stat.total})</span>
                  </Button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <main className="flex-1 min-w-0">
        <div className="mx-auto w-full max-w-[1040px] px-4 md:px-8 xl:px-10 py-8 pb-24 space-y-6">
          <p className="text-sm leading-relaxed text-muted-foreground max-w-[70ch]">
            {activeTopic
              ? activeTopic.topic.blurb
              : `${BACKEND_TOTAL_QUESTIONS} questions with complete, interview-length answers. Expand one inline or open the full page for the deep dive, code and follow-ups.`}
          </p>

          <div className="space-y-4">
            {filtered.map((entry) => (
              <QuestionCard
                key={entry.question.id}
                entry={entry}
                studied={progress.studiedIds.has(entry.question.id)}
                bookmarked={progress.bookmarkedIds.has(entry.question.id)}
                view={openViews[entry.question.id] ?? null}
                onToggleStudied={progress.toggleStudied}
                onToggleBookmark={progress.toggleBookmark}
                onToggleView={toggleView}
              />
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-[0.875rem] border border-border bg-card px-6 py-20 text-center">
              <div className="w-12 h-12 rounded-full bg-[var(--ag-tint)] text-primary flex items-center justify-center mb-4">
                <BookOpen size={22} aria-hidden="true" />
              </div>
              <h2 className="font-display text-xl font-semibold text-foreground mb-1.5">
                No questions match those filters
              </h2>
              <p className="text-sm text-muted-foreground max-w-sm">
                Try clearing a filter or broadening your search.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setQuery("");
                  setQuickFilter("all");
                  setTopic("all");
                }}
                className="mt-5 max-sm:min-h-11"
              >
                Reset filters
              </Button>
            </div>
          )}

          {relatedPractice.length > 0 && (
            <section className="rounded-[0.875rem] border border-warning/35 bg-warning/5 p-5 md:p-6">
              <h2 className="font-display flex items-center gap-2 text-base font-semibold text-foreground">
                <Dumbbell className="h-4 w-4 text-warning" aria-hidden="true" />
                Practice this topic
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {relatedPractice.length} hands-on problem
                {relatedPractice.length === 1 ? "" : "s"} for{" "}
                {activeTopic?.topic.shortTitle}. Reading is not recall — build one.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {relatedPractice.map((problem) => (
                  <Button
                    key={problem.id}
                    asChild
                    variant="outline"
                    size="sm"
                    className="max-sm:min-h-11"
                  >
                    <Link href={`${BACKEND_PRACTICE_PATH}/${problem.id}`}>
                      {problem.title}
                    </Link>
                  </Button>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
