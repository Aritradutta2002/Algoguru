"use client";

import type { ReactNode } from "react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  List,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { CodeBlock } from "@/components/CodeBlock";
import { CppQuestionAnswer } from "@/components/interview/CppQuestionAnswer";
import {
  CppBookmarkButton,
  CppLearnedButton,
  CppShareButton,
  CppCopyTextButton,
} from "@/components/interview/CppActions";
import {
  CppDifficultyBadge,
  CppPriorityBadge,
} from "@/components/interview/CppBadges";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import {
  useOnThisPage,
  useReadingProgress,
  useReadingPositionPersist,
  scrollToSection,
  type TocSection,
} from "@/hooks/useOnThisPage";
import type { InterviewQuestion, InterviewTopic } from "@/data/coreJavaInterviewData";
import type { Difficulty, InterviewPriority } from "@/data/cppInterviewMetadata";
import { cn } from "@/lib/utils";
import { scrollPageToTop } from "@/lib/scrollUtils";
import "@/styles/core-java-interview.css";

export interface LanguageDetailEntry {
  question: InterviewQuestion;
  topic: InterviewTopic;
  index: number;
  slug: string;
  meta: {
    difficulty?: Difficulty;
    priority?: InterviewPriority;
    tags?: string[];
    relatedQuestionIds?: string[];
  };
}

export interface LanguageQuestionDetailConfig {
  language?: string;
  questionSlug?: string;
  defaultLanguageSlug: string;
  languageLabel: string;
  codeLanguage: string;
  /** Overrides the default `/interview/{language}/language-questions` list route. */
  listPath?: string;
  /** Optional rich answer renderer. Defaults to the shared C++/Python renderer. */
  renderAnswer?: (answer: string) => ReactNode;
  /** Render the question's follow-up prompts when present. */
  showFollowUps?: boolean;
  /** Optional parent breadcrumb segment (e.g. Frontend -> /interview/frontend). */
  parentBreadcrumb?: { label: string; href: string };
  /** Optional topic list for navigating all topics inside the drawer. */
  topics?: InterviewTopic[];
  getEntryBySlug: (slug: string) => LanguageDetailEntry | undefined;
  getEntryById: (id: string) => LanguageDetailEntry | undefined;
  getAdjacent: (id: string) => {
    previous?: LanguageDetailEntry;
    next?: LanguageDetailEntry;
  };
  getDetailPath: (question: InterviewQuestion) => string;
  hasVisualization?: (questionId: string) => boolean;
  renderVisualization?: (questionId: string) => ReactNode;
  renderVersionBadges?: (entry: LanguageDetailEntry) => ReactNode;
  isBookmarked: (id: string) => boolean;
  toggleBookmark: (id: string) => void;
  doneMap: Record<string, boolean>;
  toggleDone: (id: string) => void;
  isUpserting: (id: string) => boolean;
  userStateLoading: boolean;
  readingSectionMap: Record<string, string>;
  saveReadingSection: (id: string, sectionId: string) => void;
}

export function LanguageQuestionDetailView({
  language: languageProp,
  questionSlug: questionSlugProp,
  defaultLanguageSlug,
  languageLabel,
  codeLanguage,
  listPath: listPathProp,
  renderAnswer,
  showFollowUps,
  parentBreadcrumb,
  topics: topicsProp,
  getEntryBySlug,
  getEntryById,
  getAdjacent,
  getDetailPath,
  hasVisualization,
  renderVisualization,
  renderVersionBadges,
  isBookmarked,
  toggleBookmark,
  doneMap,
  toggleDone,
  isUpserting,
  userStateLoading,
  readingSectionMap,
  saveReadingSection,
}: LanguageQuestionDetailConfig) {
  const params = useParams<{ questionSlug?: string; language?: string }>();
  const questionSlug = questionSlugProp ?? params.questionSlug;
  const language = languageProp ?? params.language;
  const router = useRouter();
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const topicsDrawerId = useId();
  const mobileOpenerRef = useRef<HTMLButtonElement | null>(null);
  const desktopOpenerRef = useRef<HTMLButtonElement | null>(null);
  const questionHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const pendingNavigationRef = useRef<string | null>(null);

  const entry = questionSlug ? getEntryBySlug(questionSlug) : undefined;
  const question = entry?.question;
  const topic = entry?.topic;
  const meta = entry?.meta ?? {};
  const progress = useReadingProgress();

  const tocSections = useMemo<TocSection[]>(() => {
    if (!entry) return [];
    const sections: TocSection[] = [{ id: "quick-answer", label: "Quick Answer" }];
    if (hasVisualization?.(entry.question.id)) {
      sections.push({ id: "visualization", label: "Visualization" });
    }
    sections.push({ id: "detailed-answer", label: "Detailed Explanation" });
    if (entry.question.code) {
      sections.push({ id: "code-example", label: "Code Example" });
    }
    if (entry.question.explanation) {
      sections.push({ id: "key-takeaways", label: "Key Takeaways" });
    }
    if (showFollowUps && entry.question.followUpQuestions?.length) {
      sections.push({ id: "follow-up-questions", label: "Follow-up Questions" });
    }
    if (entry.meta.relatedQuestionIds?.length) {
      sections.push({ id: "related-questions", label: "Related Questions" });
    }
    return sections;
  }, [entry, hasVisualization, showFollowUps]);

  const activeSection = useOnThisPage({ sections: tocSections });

  useReadingPositionPersist(activeSection, (sectionId) => {
    if (question?.id) saveReadingSection(question.id, sectionId);
  });

  const restoredForRef = useRef<string | null>(null);
  const skipRestoreRef = useRef(false);
  useEffect(() => {
    if (!question || restoredForRef.current === question.id || userStateLoading)
      return;
    if (skipRestoreRef.current) {
      skipRestoreRef.current = false;
      restoredForRef.current = question.id;
      return;
    }
    restoredForRef.current = question.id;
    const saved = readingSectionMap[question.id];
    if (saved && document.getElementById(saved)) {
      requestAnimationFrame(() => {
        scrollToSection(saved);
      });
    }
  }, [question, readingSectionMap, userStateLoading]);

  useEffect(() => {
    if (question) {
      document.title = `${question.question} — ${languageLabel} Interview | AlgoGuru`;
    }
    return () => {
      document.title = "AlgoGuru";
    };
  }, [question, languageLabel]);

  const answerSections = useMemo(
    () => (question?.answer ? question.answer.split("\n\n").filter(Boolean) : []),
    [question?.answer],
  );

  const effectiveLanguage = language ?? defaultLanguageSlug;
  const listPath =
    listPathProp ?? `/interview/${effectiveLanguage}/language-questions`;

  if (!entry || !question) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground px-4">
        <p className="text-lg font-semibold mb-2">Question not found</p>
        <p className="text-sm text-muted-foreground mb-6">
          The question you&apos;re looking for doesn&apos;t exist or the link is broken.
        </p>
        <Button type="button" variant="accent" onClick={() => router.push(listPath)}>
          Back to {languageLabel} Q&amp;A
        </Button>
      </div>
    );
  }

  const { previous, next } = getAdjacent(question.id);
  const shareUrl =
    typeof window !== "undefined" ? window.location.href : getDetailPath(question);
  const quickAnswer = answerSections[0] ?? "";
  const hasDeepDive = answerSections.length > 1;
  const sectionNumber = (id: string) =>
    String(Math.max(1, tocSections.findIndex((s) => s.id === id) + 1)).padStart(
      2,
      "0",
    );

  const handleDrawerOpen = () => {
    setDrawerOpen(true);
  };

  const handleDrawerNavigate = (destination: string) => {
    pendingNavigationRef.current = destination;
    setDrawerOpen(false);
  };

  const handleQuestionNavigate = (slug: string) => {
    skipRestoreRef.current = true;
    router.push(`${listPath}/${slug}`);
    scrollPageToTop(document.querySelector(".cjd-page"), "auto");
  };

  const handleBookmark = (id: string) => {
    if (!user && !authLoading) {
      toast({
        title: "Please sign in",
        description:
          "Login is required to save bookmarks. Your bookmarks are stored per account.",
        variant: "destructive",
      });
      router.push("/auth");
      return;
    }
    toggleBookmark(id);
  };

  const handleLearned = (id: string) => {
    if (!user && !authLoading) {
      toast({
        title: "Please sign in",
        description:
          "Login is required to save progress. Your progress is stored per account.",
        variant: "destructive",
      });
      router.push("/auth");
      return;
    }
    toggleDone(id);
  };

  return (
    <div className="cjd-page min-h-screen bg-background text-foreground">
      <header className="cjd-sticky-bar cjq-reader-bar sticky top-0 z-30 border-b">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 flex items-center gap-3 py-2.5">
          <Link
            href={listPath}
            className="cjq-toolbar-btn inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] max-sm:min-h-11 rounded-lg border text-xs font-semibold transition-colors"
            aria-label="Back to question list"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span className="hidden sm:inline">All Questions</span>
          </Link>
          <Button
            ref={mobileOpenerRef}
            variant="bare"
            size="bare"
            type="button"
            onClick={handleDrawerOpen}
            className="cjq-toolbar-btn inline-flex h-9 w-9 max-sm:min-h-11 max-sm:min-w-11 shrink-0 items-center justify-center rounded-lg border lg:hidden transition-colors"
            aria-label="Browse all topics"
            aria-haspopup="dialog"
            aria-expanded={drawerOpen}
            aria-controls={topicsDrawerId}
          >
            <List size={14} aria-hidden="true" />
          </Button>
          <span className="font-mono text-xs font-semibold text-primary tabular-nums shrink-0">
            Q{String(entry.index + 1).padStart(2, "0")}
          </span>
          <span className="text-sm font-semibold truncate flex-1 min-w-0 hidden sm:block">
            {question.question}
          </span>
          <div className="hidden md:flex items-center gap-2 w-32">
            <div
              className="flex-1 h-1 rounded-full bg-border overflow-hidden"
              role="progressbar"
              aria-label="Reading progress"
              aria-valuenow={Math.round(progress * 100)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full bg-primary transition-[width] duration-150"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
            <span className="text-xs font-mono text-muted-foreground tabular-nums">
              {Math.round(progress * 100)}%
            </span>
          </div>
          <CppBookmarkButton
            questionId={question.id}
            isBookmarked={isBookmarked(question.id)}
            onToggle={handleBookmark}
            compact
          />
          <CppLearnedButton
            questionId={question.id}
            isLearned={Boolean(doneMap[question.id])}
            isUpserting={isUpserting(question.id)}
            onToggle={handleLearned}
            compact
          />
          <CppShareButton url={shareUrl} title={question.question} compact />
        </div>
      </header>

      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-6 md:py-10 cjd-grid">
        <aside className="cjd-sidebar hidden lg:block">
          <div className="cjd-sidebar-inner sticky top-[57px] max-h-[calc(100vh-116px)] overflow-y-auto pr-2">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen size={14} className="text-primary" />
              <span className="text-xs font-medium text-muted-foreground">
                {languageLabel} Interview
              </span>
            </div>
            <Button
              variant="bare"
              size="bare"
              ref={desktopOpenerRef}
              type="button"
              onClick={handleDrawerOpen}
              className="w-full text-left px-3 py-2 rounded-lg border border-border bg-card hover:bg-[var(--ag-tint)] hover:border-primary/35 transition-colors mb-2"
              aria-haspopup="dialog"
              aria-expanded={drawerOpen}
              aria-controls={topicsDrawerId}
            >
              <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                <List size={12} aria-hidden="true" />
                Browse all topics
              </span>
            </Button>
            <nav aria-label="Question navigation">
              {previous && (
                <Button variant="bare" size="bare"
                  type="button"
                  onClick={() => handleQuestionNavigate(previous.slug)}
                  className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-muted/50 transition-colors group"
                >
                  <span className="block text-xs font-medium text-muted-foreground/60 mb-0.5">
                    ← Previous
                  </span>
                  <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground leading-snug line-clamp-2">
                    {previous.question.question}
                  </span>
                </Button>
              )}
              {next && (
                <Button variant="bare" size="bare"
                  type="button"
                  onClick={() => handleQuestionNavigate(next.slug)}
                  className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-muted/50 transition-colors group"
                >
                  <span className="block text-xs font-medium text-muted-foreground/60 mb-0.5">
                    Next →
                  </span>
                  <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground leading-snug line-clamp-2">
                    {next.question.question}
                  </span>
                </Button>
              )}
            </nav>
          </div>
        </aside>

        <main className="cjd-main min-w-0">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-muted-foreground mb-6 flex-wrap font-mono"
          >
            <Link href="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <ChevronRight size={11} aria-hidden="true" />
            <Link
              href={parentBreadcrumb ? "/interview" : `/interview/${effectiveLanguage}`}
              className="hover:text-primary transition-colors"
            >
              Interview
            </Link>
            {parentBreadcrumb && (
              <>
                <ChevronRight size={11} aria-hidden="true" />
                <Link
                  href={parentBreadcrumb.href}
                  className="hover:text-primary transition-colors"
                >
                  {parentBreadcrumb.label}
                </Link>
              </>
            )}
            <ChevronRight size={11} aria-hidden="true" />
            <Link href={listPath} className="hover:text-primary transition-colors">
              {languageLabel}
            </Link>
            <ChevronRight size={11} aria-hidden="true" />
            <span className="text-foreground truncate max-w-[220px]">
              {question.question}
            </span>
          </nav>

          <article className="cjd-article" aria-labelledby="question-title">
            <header className="cjd-question-header mb-8">
              <div className="flex items-center gap-2.5 flex-wrap mb-4">
                <Badge className="font-mono text-xs font-semibold px-2.5 py-1 rounded-md bg-[var(--ag-tint)] border border-primary/25 text-primary tabular-nums">
                  Q{String(entry.index + 1).padStart(2, "0")}
                </Badge>
                <span className="text-xs font-medium text-muted-foreground inline-flex items-center gap-1">
                  <span aria-hidden="true">{topic?.icon}</span> {topic?.title}
                </span>
                {meta.difficulty && <CppDifficultyBadge difficulty={meta.difficulty} />}
                {meta.priority && <CppPriorityBadge priority={meta.priority} />}
                {renderVersionBadges?.(entry)}
                {meta.tags && meta.tags.length > 0 && (
                  <span className="hidden md:flex items-center gap-1.5">
                    {meta.tags.slice(0, 3).map((tag) => (
                      <Badge
                        key={tag}
                        variant="outline"
                        className="text-xs font-mono text-muted-foreground px-2 py-0.5 rounded-full border-border"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </span>
                )}
              </div>
              <h1
                ref={questionHeadingRef}
                id="question-title"
                tabIndex={-1}
                className="cjq-detail-title text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight leading-tight mb-4"
              >
                {question.question}
              </h1>
              {question.explanation && (
                <p className="cjd-mental-model text-sm md:text-base text-muted-foreground leading-relaxed border-l-2 border-primary/50 pl-4">
                  <span className="font-semibold text-foreground">In short: </span>
                  {question.explanation}
                </p>
              )}
            </header>

            <section
              id="quick-answer"
              className="cjd-section scroll-mt-36"
              aria-labelledby="quick-answer-heading"
            >
              <h2 id="quick-answer-heading" className="cjd-section-heading">
                <span className="cjd-section-icon" aria-hidden="true">
                  {sectionNumber("quick-answer")}
                </span>
                Quick Answer
              </h2>
              <div className="cjd-surface rounded-[0.875rem] p-5 md:p-6">
                {renderAnswer ? (
                  renderAnswer(quickAnswer)
                ) : (
                  <CppQuestionAnswer answer={quickAnswer} />
                )}
              </div>
            </section>

            {hasVisualization?.(question.id) && (
              <div id="visualization" className="scroll-mt-36">
                {renderVisualization?.(question.id)}
              </div>
            )}

            {hasDeepDive && (
              <section
                id="detailed-answer"
                className="cjd-section scroll-mt-36"
                aria-labelledby="detailed-answer-heading"
              >
                <h2 id="detailed-answer-heading" className="cjd-section-heading">
                  <span className="cjd-section-icon" aria-hidden="true">
                    {sectionNumber("detailed-answer")}
                  </span>
                  Detailed Explanation
                </h2>
                <div className="cjd-surface rounded-[0.875rem] p-5 md:p-6">
                  {renderAnswer ? (
                    renderAnswer(answerSections.slice(1).join("\n\n"))
                  ) : (
                    <CppQuestionAnswer answer={answerSections.slice(1).join("\n\n")} />
                  )}
                </div>
              </section>
            )}

            {question.code && (
              <section
                id="code-example"
                className="cjd-section scroll-mt-36"
                aria-labelledby="code-example-heading"
              >
                <h2 id="code-example-heading" className="cjd-section-heading">
                  <span className="cjd-section-icon" aria-hidden="true">
                    {sectionNumber("code-example")}
                  </span>
                  Code Example
                </h2>
                <CodeBlock
                  surface="reader"
                  language={question.codeLanguage || codeLanguage}
                  code={question.code}
                  title="Example"
                />
              </section>
            )}

            {question.explanation && (
              <section
                id="key-takeaways"
                className="cjd-section scroll-mt-36"
                aria-labelledby="key-takeaways-heading"
              >
                <h2 id="key-takeaways-heading" className="cjd-section-heading">
                  <span className="cjd-section-icon" aria-hidden="true">
                    {sectionNumber("key-takeaways")}
                  </span>
                  Key Takeaways
                </h2>
                <div className="cjd-surface rounded-[0.875rem] p-5 md:p-6">
                  <p className="text-sm md:text-base leading-relaxed text-foreground/90 max-w-[68ch]">
                    {question.explanation}
                  </p>
                </div>
              </section>
            )}

            {showFollowUps && question.followUpQuestions?.length ? (
              <section
                id="follow-up-questions"
                className="cjd-section scroll-mt-36"
                aria-labelledby="follow-up-questions-heading"
              >
                <h2 id="follow-up-questions-heading" className="cjd-section-heading">
                  <span className="cjd-section-icon" aria-hidden="true">
                    {sectionNumber("follow-up-questions")}
                  </span>
                  Follow-up Questions
                </h2>
                <div className="cjd-surface rounded-[0.875rem] p-5 md:p-6">
                  <ul className="space-y-3">
                    {question.followUpQuestions.map((followUp) => (
                      <li
                        key={followUp}
                        className="flex items-start gap-3 text-sm md:text-base leading-relaxed text-foreground/90"
                      >
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                        <span>{followUp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            ) : null}

            {meta.relatedQuestionIds && meta.relatedQuestionIds.length > 0 && (
              <section
                id="related-questions"
                className="cjd-section scroll-mt-36"
                aria-labelledby="related-questions-heading"
              >
                <h2 id="related-questions-heading" className="cjd-section-heading">
                  <span className="cjd-section-icon" aria-hidden="true">
                    {sectionNumber("related-questions")}
                  </span>
                  Related Questions
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {meta.relatedQuestionIds.map((rid) => {
                    const related = getEntryById(rid);
                    if (!related) return null;
                    return (
                      <Link
                        key={rid}
                        href={getDetailPath(related.question)}
                        className="cjd-surface rounded-[0.875rem] p-4 hover:border-primary/40 hover:bg-[var(--ag-tint)] transition-colors group"
                      >
                        <span className="block text-xs font-mono font-medium text-muted-foreground mb-1.5 tabular-nums">
                          Q{String(related.index + 1).padStart(2, "0")} ·{" "}
                          {related.topic.title}
                        </span>
                        <span className="text-sm font-semibold leading-snug group-hover:text-primary transition-colors">
                          {related.question.question}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary mt-2">
                          Read <ArrowRight size={12} aria-hidden="true" />
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}

            <div className="flex items-center gap-2.5 flex-wrap mt-10 pt-6 border-t border-border">
              <CppBookmarkButton
                questionId={question.id}
                isBookmarked={isBookmarked(question.id)}
                onToggle={handleBookmark}
              />
              <CppLearnedButton
                questionId={question.id}
                isLearned={Boolean(doneMap[question.id])}
                isUpserting={isUpserting(question.id)}
                onToggle={handleLearned}
              />
              <CppShareButton url={shareUrl} title={question.question} />
              {question.explanation && (
                <CppCopyTextButton
                  text={`${question.question}\n\n${question.explanation}`}
                  label="Copy Summary"
                />
              )}
            </div>

            <nav className="grid sm:grid-cols-2 gap-3 mt-8" aria-label="Question pagination">
              {previous ? (
                <Button
                  variant="bare"
                  size="bare"
                  type="button"
                  onClick={() => handleQuestionNavigate(previous.slug)}
                  className="cjd-surface rounded-[0.875rem] p-4 text-left hover:border-primary/40 hover:bg-[var(--ag-tint)] transition-colors group"
                >
                  <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-1.5">
                    <ArrowLeft size={12} aria-hidden="true" /> Previous
                  </span>
                  <span className="text-sm font-semibold leading-snug group-hover:text-primary transition-colors line-clamp-2">
                    {previous.question.question}
                  </span>
                </Button>
              ) : (
                <div className="hidden sm:block" />
              )}
              {next && (
                <Button
                  variant="bare"
                  size="bare"
                  type="button"
                  onClick={() => handleQuestionNavigate(next.slug)}
                  className="cjd-surface rounded-[0.875rem] p-4 text-right hover:border-primary/40 hover:bg-[var(--ag-tint)] transition-colors group"
                >
                  <span className="flex items-center justify-end gap-1.5 text-xs font-medium text-muted-foreground mb-1.5">
                    Next <ArrowRight size={12} aria-hidden="true" />
                  </span>
                  <span className="text-sm font-semibold leading-snug group-hover:text-primary transition-colors line-clamp-2">
                    {next.question.question}
                  </span>
                </Button>
              )}
            </nav>
          </article>
        </main>

        <aside className="cjd-toc hidden xl:block">
          <div className="sticky top-[57px]">
            <span className="text-xs font-medium text-muted-foreground block mb-3">
              On This Page
            </span>
            <nav aria-label="On this page" className="space-y-0.5">
              {tocSections.map((section) => (
                <Button variant="bare" size="bare"
                  key={section.id}
                  type="button"
                  onClick={() => scrollToSection(section.id)}
                  aria-current={activeSection === section.id ? "true" : undefined}
                  className={cn(
                    "w-full text-left px-3 py-1.5 rounded-md text-xs border-l-2 transition-colors",
                    activeSection === section.id
                      ? "border-primary text-primary font-semibold bg-primary/5"
                      : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/40",
                  )}
                >
                  {section.label}
                </Button>
              ))}
            </nav>
          </div>
        </aside>
      </div>

      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent
          id={topicsDrawerId}
          side="left"
          overlayClassName="z-[80]"
          showClose={false}
          aria-modal="true"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            const visibleOpener = window.matchMedia("(min-width: 1024px)").matches
              ? desktopOpenerRef.current
              : mobileOpenerRef.current;
            const focusTarget = visibleOpener?.isConnected
              ? visibleOpener
              : questionHeadingRef.current;
            if (focusTarget?.isConnected) {
              focusTarget.focus();
            }

            const destination = pendingNavigationRef.current;
            pendingNavigationRef.current = null;
            if (destination) {
              router.push(destination);
            }
          }}
          className="z-[80] flex h-full w-[300px] max-w-[85vw] flex-col overflow-hidden border-r border-border bg-card p-0 shadow-overlay backdrop-blur-none sm:max-w-[300px]"
        >
          <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4">
            <div>
              <SheetTitle className="font-display flex items-center gap-2 text-sm font-semibold">
                <BookOpen size={15} className="text-primary" aria-hidden="true" />
                Topics
              </SheetTitle>
              <SheetDescription className="sr-only">
                Browse {languageLabel} interview topics and questions.
              </SheetDescription>
            </div>
            <Button
              variant="bare"
              size="bare"
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="p-2 rounded-lg border border-border hover:bg-muted transition-colors min-h-11 min-w-11 flex items-center justify-center"
              aria-label="Close topics drawer"
            >
              <X size={16} />
            </Button>
          </div>
          <ScrollArea className="min-h-0 flex-1">
            <div className="p-4">
              <Button
                variant="bare"
                size="bare"
                type="button"
                onClick={() => handleDrawerNavigate(listPath)}
                className="w-full text-left px-3 py-2.5 rounded-lg bg-[var(--ag-tint)] border border-primary/25 text-primary text-sm font-semibold mb-3"
              >
                ← All {languageLabel} Questions
              </Button>
              {entry && (
                <Button
                  variant="bare"
                  size="bare"
                  type="button"
                  onClick={() =>
                    handleDrawerNavigate(`${listPath}?topic=${entry.topic.id}`)
                  }
                  className="w-full text-left px-3 py-2.5 rounded-lg bg-muted border border-border text-sm font-semibold mb-2"
                >
                  {entry.topic.icon} {entry.topic.title} (current)
                </Button>
              )}
              {topicsProp
                ?.filter((t) => t.id !== entry?.topic.id)
                .map((topicItem) => (
                  <Button
                    key={topicItem.id}
                    variant="bare"
                    size="bare"
                    type="button"
                    onClick={() =>
                      handleDrawerNavigate(`${listPath}?topic=${topicItem.id}`)
                    }
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-muted border border-transparent text-sm text-muted-foreground hover:text-foreground mb-1 flex items-center justify-between gap-2"
                  >
                    <span className="truncate">
                      {topicItem.icon} {topicItem.title}
                    </span>
                    <span className="text-xs font-mono opacity-75 tabular-nums shrink-0">
                      {topicItem.questions.length}
                    </span>
                  </Button>
                ))}
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>
    </div>
  );
}
