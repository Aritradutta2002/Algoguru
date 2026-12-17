"use client";

import type { ReactNode } from "react";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Code2,
  FileText,
  Flame,
  LayoutGrid,
  Network,
  PanelLeftOpen,
  Search,
  StickyNote,
  X,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SearchInput } from "@/components/ui/search-input";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { AppTooltip } from "@/components/ui/tooltip";
import { useSidebar } from "@/components/ui/sidebar";
import { CodeBlock } from "@/components/CodeBlock";
import { DraggableNoteEditor } from "@/components/DraggableNoteEditor";
import { CppBookmarkButton } from "@/components/interview/CppActions";
import {
  CppDifficultyBadge,
  CppPriorityBadge,
} from "@/components/interview/CppBadges";
import { CppQuestionAnswer } from "@/components/interview/CppQuestionAnswer";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import type { InterviewQuestion, InterviewTopic } from "@/data/coreJavaInterviewData";
import type { Difficulty, InterviewPriority } from "@/data/cppInterviewMetadata";
import { exportNotesPdf } from "./exportNotesPdf";
import { InterviewNotesDrawer } from "./InterviewNotesDrawer";
import "@/styles/core-java-interview.css";

type SolutionView = "theory" | "code" | "visual" | null;
type FilterKind =
  | "all"
  | "most-asked"
  | "easy"
  | "medium"
  | "hard"
  | "bookmarked"
  | "completed";

const FILTER_OPTIONS: { id: FilterKind; label: string; isHot?: boolean }[] = [
  { id: "all", label: "All" },
  { id: "most-asked", label: "Most Asked", isHot: true },
  { id: "easy", label: "Easy" },
  { id: "medium", label: "Medium" },
  { id: "hard", label: "Hard" },
  { id: "bookmarked", label: "Bookmarked" },
  { id: "completed", label: "Completed" },
];

export interface LanguageQuestionEntry {
  question: InterviewQuestion;
  topic: InterviewTopic;
  index: number;
  slug: string;
  meta: {
    difficulty?: Difficulty;
    priority?: InterviewPriority;
    tags?: string[];
  };
}

export interface LanguageTrackLink {
  id: string;
  label: string;
  href: string;
  count?: number;
  active: boolean;
}

export interface LanguageQuestionsConfig {
  language?: string;
  defaultLanguageSlug: string;
  languageLabel: string;
  pageTitle: string;
  codeLanguage: string;
  pdfTitle: string;
  pdfFilename: string;
  topics: InterviewTopic[];
  allQuestions: LanguageQuestionEntry[];
  doneMap: Record<string, boolean>;
  notesMap: Record<string, string>;
  upsertingId: string | null;
  toggleDone: (id: string) => void;
  saveNote: (id: string, note: string) => Promise<boolean>;
  deleteNote: (id: string) => Promise<boolean>;
  isBookmarked: (id: string) => boolean;
  toggleBookmark: (id: string) => void;
  bookmarkedIds: string[];
  getDetailPath: (question: InterviewQuestion) => string;
  renderExtraMeta?: (entry: LanguageQuestionEntry) => ReactNode;
  renderAnswer?: (answer: string) => ReactNode;
  hasVisualization?: (questionId: string) => boolean;
  renderVisualization?: (questionId: string) => ReactNode;
  trackLinks?: LanguageTrackLink[];
  parentBreadcrumb?: { label: string; href: string };
}

interface QuestionCardProps {
  entry: LanguageQuestionEntry;
  codeLanguage: string;
  detailPath: string;
  extraMeta?: ReactNode;
  isDone: boolean;
  hasNote: boolean;
  isBookmarked: boolean;
  hasVisual: boolean;
  activeView: SolutionView;
  onToggleDone: (id: string) => void;
  onToggleView: (id: string, view: Exclude<SolutionView, null>) => void;
  onOpenNote: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  renderAnswer?: (answer: string) => ReactNode;
  renderVisualization?: (questionId: string) => ReactNode;
}

const _QuestionCard = ({
  entry,
  codeLanguage,
  detailPath,
  extraMeta,
  isDone,
  hasNote,
  isBookmarked,
  hasVisual,
  activeView,
  onToggleDone,
  onToggleView,
  onOpenNote,
  onToggleBookmark,
  renderAnswer,
  renderVisualization,
}: QuestionCardProps) => {
  const { question, topic, meta } = entry;

  return (
    <Card
      className={`cjq-qcard rounded-[0.875rem] border overflow-hidden relative shadow-none transition-colors ${
        isDone
          ? "cjq-qcard--done border-success/35 bg-success/5"
          : activeView
            ? "cjq-qcard--active border-primary/45 bg-card"
            : "border-border bg-card hover:border-primary/35"
      }`}
    >
      {activeView && !isDone && (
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
            onClick={() => onToggleDone(question.id)}
            title={isDone ? "Mark undone" : "Mark as learned"}
            aria-pressed={isDone}
            aria-label={isDone ? "Mark as not learned" : "Mark as learned"}
            className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
              isDone
                ? "bg-success border-success text-success-foreground"
                : "border-border hover:border-success/60 bg-background hover:bg-success/10"
            }`}
          >
            {isDone && <Check size={14} strokeWidth={3} />}
          </Button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2.5 flex-wrap">
              <span className="text-xs font-mono font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-md tabular-nums">
                Q{String(entry.index + 1).padStart(2, "0")}
              </span>
              <span className="text-xs font-medium text-muted-foreground inline-flex items-center gap-1">
                <span aria-hidden="true">{topic.icon}</span> {topic.title}
              </span>
              {meta.difficulty && <CppDifficultyBadge difficulty={meta.difficulty} />}
              {meta.priority === "very-high" && (
                <CppPriorityBadge priority="very-high" />
              )}
              {extraMeta}
              {isDone && (
                <Badge className="text-xs font-medium bg-success/10 text-success rounded-full border-transparent">
                  Learned
                </Badge>
              )}
              {hasNote && (
                <Badge className="text-xs font-medium bg-warning/10 text-warning rounded-full border-transparent">
                  Note Added
                </Badge>
              )}
            </div>

            <Link href={detailPath} className="group/title block">
              <h3
                className={`font-display text-lg md:text-xl font-semibold leading-snug tracking-tight mb-2 transition-colors group-hover/title:text-primary ${
                  isDone ? "text-muted-foreground" : "text-foreground"
                }`}
              >
                {question.question}
              </h3>
            </Link>

            {question.explanation && (
              <p className="text-sm leading-relaxed text-muted-foreground mb-4 max-w-[70ch]">
                {question.explanation}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-border/60">
              <Button
                type="button"
                variant={activeView === "theory" ? "accent" : "outline"}
                size="sm"
                onClick={() => onToggleView(question.id, "theory")}
                aria-expanded={activeView === "theory"}
                className="max-sm:min-h-11"
              >
                <FileText size={14} aria-hidden="true" />
                Quick Answer
              </Button>

              {question.code && (
                <Button
                  type="button"
                  variant={activeView === "code" ? "accent" : "outline"}
                  size="sm"
                  onClick={() => onToggleView(question.id, "code")}
                  aria-expanded={activeView === "code"}
                  className="max-sm:min-h-11"
                >
                  <Code2 size={14} aria-hidden="true" />
                  Example
                </Button>
              )}

              {hasVisual && (
                <Button
                  type="button"
                  variant={activeView === "visual" ? "accent" : "outline"}
                  size="sm"
                  onClick={() => onToggleView(question.id, "visual")}
                  aria-expanded={activeView === "visual"}
                  className="max-sm:min-h-11"
                >
                  <Network size={14} aria-hidden="true" />
                  Visual
                </Button>
              )}

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenNote(question.id)}
                aria-label={
                  hasNote ? "Edit note for this question" : "Add note for this question"
                }
                className={`max-sm:min-h-11 ${
                  hasNote
                    ? "border-warning/40 bg-warning/10 text-warning hover:bg-warning/15 hover:text-warning"
                    : ""
                }`}
              >
                <StickyNote size={14} aria-hidden="true" />
                {hasNote ? "Edit Note" : "Note"}
              </Button>

              <div className="flex-1" />

              <CppBookmarkButton
                questionId={question.id}
                isBookmarked={isBookmarked}
                onToggle={onToggleBookmark}
                compact
              />

              <Button
                asChild
                variant="ghost"
                size="sm"
                className="max-sm:min-h-11 text-muted-foreground hover:text-foreground"
              >
                <Link
                  href={detailPath}
                  aria-label={`Read full answer: ${question.question}`}
                >
                  Read <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {activeView && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-border/60 bg-muted/25 p-5 md:p-6">
              {activeView === "theory" && (
                <div className="cjq-doc-box">
                  {renderAnswer ? (
                    renderAnswer(question.answer)
                  ) : (
                    <CppQuestionAnswer answer={question.answer} />
                  )}
                </div>
              )}
              {activeView === "code" && question.code && (
                <div className="rounded-xl overflow-hidden border border-border">
                  <CodeBlock
                    surface="reader"
                    language={question.codeLanguage || codeLanguage}
                    code={question.code}
                    title="Implementation"
                  />
                </div>
              )}
              {activeView === "visual" && hasVisual && (
                <div className="rounded-xl overflow-hidden border border-border bg-card p-4">
                  {renderVisualization?.(question.id)}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
};

function areQuestionCardsEqual(
  prev: QuestionCardProps,
  next: QuestionCardProps,
): boolean {
  return (
    prev.entry.question.id === next.entry.question.id &&
    prev.isDone === next.isDone &&
    prev.hasNote === next.hasNote &&
    prev.isBookmarked === next.isBookmarked &&
    prev.activeView === next.activeView
  );
}

const QuestionCard = memo(_QuestionCard, areQuestionCardsEqual);

export function LanguageQuestionsView({
  language: languageProp,
  defaultLanguageSlug,
  languageLabel,
  pageTitle,
  codeLanguage,
  pdfTitle,
  pdfFilename,
  topics,
  allQuestions,
  doneMap,
  notesMap,
  upsertingId,
  toggleDone,
  saveNote,
  deleteNote,
  isBookmarked,
  toggleBookmark,
  bookmarkedIds,
  getDetailPath,
  renderExtraMeta,
  renderAnswer,
  hasVisualization,
  renderVisualization,
  trackLinks,
  parentBreadcrumb,
}: LanguageQuestionsConfig) {
  const params = useParams<{ language?: string }>();
  const language = languageProp ?? params.language;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();
  const backRoute = language ? `/interview/${language}` : "/interview";

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<string | null>(
    searchParams.get("topic"),
  );
  const [activeFilter, setActiveFilter] = useState<FilterKind>(
    (searchParams.get("filter") as FilterKind) || "all",
  );
  const [solutionViewMap, setSolutionViewMap] = useState<
    Record<string, SolutionView>
  >({});
  const [topicSidebarOpen, setTopicSidebarOpen] = useState(false);
  const [showNotesPanel, setShowNotesPanel] = useState(false);
  const [deletingNoteId, setDeletingNoteId] = useState<string | null>(null);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const { setOpen: setGlobalSidebarOpen, toggleSidebar } = useSidebar();
  const sidebarWasOpen = useRef<boolean | null>(null);

  useEffect(() => {
    document.title = pageTitle;
    return () => {
      document.title = "AlgoGuru";
    };
  }, [pageTitle]);

  useEffect(() => {
    setSelectedTopic(searchParams.get("topic"));
    const filter = searchParams.get("filter") as FilterKind | null;
    if (filter && FILTER_OPTIONS.some((f) => f.id === filter)) {
      setActiveFilter(filter);
    } else {
      setActiveFilter("all");
    }
  }, [searchParams]);

  useEffect(() => {
    const sidebarEl = document.querySelector('[data-sidebar="sidebar"]');
    const isExpanded = sidebarEl?.closest('[data-state="expanded"]') !== null;
    sidebarWasOpen.current = isExpanded;
    setGlobalSidebarOpen(false);
    return () => {
      if (sidebarWasOpen.current) {
        setGlobalSidebarOpen(true);
      }
    };
  }, [setGlobalSidebarOpen]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const closeTopicsOnDesktop = () => {
      if (desktopQuery.matches) setTopicSidebarOpen(false);
    };
    closeTopicsOnDesktop();
    window.addEventListener("resize", closeTopicsOnDesktop);
    return () => window.removeEventListener("resize", closeTopicsOnDesktop);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isTyping =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;
      if (e.key === "/" && !isTyping) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === "Escape" && !e.defaultPrevented) {
        if (activeNoteId) setActiveNoteId(null);
        if (showNotesPanel) setShowNotesPanel(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [activeNoteId, showNotesPanel]);

  const updateSearchParams = useCallback(
    (updater: (next: URLSearchParams) => void) => {
      const next = new URLSearchParams(searchParams.toString());
      updater(next);
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const requireLogin = useCallback(
    (action: string) => {
      toast({
        title: "Please sign in",
        description: `Login is required to ${action}. Your saved progress and notes are stored per account in the database.`,
        variant: "destructive",
      });
      router.push("/auth");
    },
    [router, toast],
  );

  const handleToggleDone = useCallback(
    (id: string) => {
      if (!user && !authLoading) {
        requireLogin("save progress");
        return;
      }
      toggleDone(id);
    },
    [user, authLoading, requireLogin, toggleDone],
  );

  const handleToggleBookmark = useCallback(
    (id: string) => {
      if (!user && !authLoading) {
        requireLogin("save bookmarks");
        return;
      }
      toggleBookmark(id);
    },
    [user, authLoading, requireLogin, toggleBookmark],
  );

  const openNote = useCallback(
    (id: string) => {
      setActiveNoteId(id);
      setNoteDraft(notesMap[id] || "");
    },
    [notesMap],
  );

  const handleSaveNote = async () => {
    if (!activeNoteId) return;
    const ok = await saveNote(activeNoteId, noteDraft);
    if (ok) {
      setActiveNoteId(null);
      setNoteDraft("");
    }
  };

  const handleDeleteNoteFromPanel = async (id: string) => {
    setDeletingNoteId(id);
    await deleteNote(id);
    setDeletingNoteId(null);
  };

  const toggleSolutionView = useCallback(
    (id: string, view: Exclude<SolutionView, null>) => {
      setSolutionViewMap((prev) => ({
        ...prev,
        [id]: prev[id] === view ? null : view,
      }));
    },
    [],
  );

  const totalQuestions = allQuestions.length;
  const doneCount = useMemo(
    () => allQuestions.filter((q) => doneMap[q.question.id]).length,
    [allQuestions, doneMap],
  );
  const progressPct =
    totalQuestions > 0 ? Math.round((doneCount / totalQuestions) * 100) : 0;

  const filteredEntries = useMemo(() => {
    const q = debouncedSearch.toLowerCase().trim();
    return allQuestions.filter((entry) => {
      const { question, topic, meta } = entry;

      if (selectedTopic && topic.id !== selectedTopic) return false;

      if (q) {
        const searchable = [
          question.question,
          question.answer,
          question.explanation,
          topic.title,
          ...(meta.tags ?? []),
          meta.difficulty ?? "",
          meta.priority ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!searchable.includes(q)) return false;
      }

      switch (activeFilter) {
        case "most-asked":
          if (meta.priority !== "very-high" && meta.priority !== "high")
            return false;
          break;
        case "easy":
          if (meta.difficulty !== "easy") return false;
          break;
        case "medium":
          if (meta.difficulty !== "medium") return false;
          break;
        case "hard":
          if (meta.difficulty !== "hard") return false;
          break;
        case "bookmarked":
          if (!bookmarkedIds.includes(question.id)) return false;
          break;
        case "completed":
          if (!doneMap[question.id]) return false;
          break;
        default:
          break;
      }
      return true;
    });
  }, [
    allQuestions,
    debouncedSearch,
    selectedTopic,
    activeFilter,
    bookmarkedIds,
    doneMap,
  ]);

  const groupedTopics = useMemo(() => {
    const order = new Map(topics.map((t) => [t.id, t]));
    const groups = new Map<
      string,
      { topic: InterviewTopic; entries: LanguageQuestionEntry[] }
    >();
    for (const entry of filteredEntries) {
      const g = groups.get(entry.topic.id) ?? {
        topic: entry.topic,
        entries: [],
      };
      g.entries.push(entry);
      groups.set(entry.topic.id, g);
    }
    return Array.from(order.keys())
      .map((id) => groups.get(id))
      .filter((g): g is NonNullable<typeof g> => Boolean(g));
  }, [topics, filteredEntries]);

  const hasActiveFilters =
    Boolean(debouncedSearch.trim()) ||
    Boolean(selectedTopic) ||
    activeFilter !== "all";

  const clearFilters = useCallback(() => {
    setSearchQuery("");
    setDebouncedSearch("");
    setSelectedTopic(null);
    setActiveFilter("all");
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  const handleTopicClick = useCallback(
    (topicId: string | null) => {
      setSelectedTopic(topicId);
      updateSearchParams((next) => {
        if (topicId) next.set("topic", topicId);
        else next.delete("topic");
      });
    },
    [updateSearchParams],
  );

  const handleFilterClick = useCallback(
    (filter: FilterKind) => {
      setActiveFilter(filter);
      updateSearchParams((next) => {
        if (filter === "all") next.delete("filter");
        else next.set("filter", filter);
      });
    },
    [updateSearchParams],
  );

  const handleDownloadPdf = useCallback(() => {
    const items = Object.entries(notesMap)
      .filter(([, note]) => Boolean(note))
      .map(([id, note]) => ({
        title: allQuestions.find((q) => q.question.id === id)?.question.question ?? id,
        note,
      }));
    void exportNotesPdf(pdfTitle, pdfFilename, items);
  }, [allQuestions, notesMap, pdfFilename, pdfTitle]);

  return (
    <Sheet open={topicSidebarOpen} onOpenChange={setTopicSidebarOpen}>
      <div className="cjq-list-root cjq-page min-h-screen flex flex-col">
      <header className="cjq-reader-bar shrink-0 relative z-30">
        <div className="mx-auto w-full max-w-[1400px] px-4 md:px-6">
          <div className="py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 md:gap-4 min-w-0">
              <Button
                variant="bare"
                size="bare"
                type="button"
                onClick={() => router.push(backRoute)}
                className="cjq-toolbar-btn group flex items-center justify-center w-9 h-9 rounded-lg border shrink-0 max-sm:min-h-11 max-sm:min-w-11"
                aria-label="Go back"
              >
                <ArrowLeft
                  size={16}
                  className="text-muted-foreground group-hover:text-primary"
                />
              </Button>
              <div className="min-w-0">
                <nav
                  aria-label="Breadcrumb"
                  className="hidden md:flex items-center gap-1 text-xs text-muted-foreground font-mono mb-0.5"
                >
                  <Link href="/" className="hover:text-primary transition-colors">
                    Home
                  </Link>
                  <ChevronRight size={10} aria-hidden="true" />
                  <Link
                    href="/interview"
                    className="hover:text-primary transition-colors"
                  >
                    Interview
                  </Link>
                  {parentBreadcrumb && (
                    <>
                      <ChevronRight size={10} aria-hidden="true" />
                      <Link
                        href={parentBreadcrumb.href}
                        className="hover:text-primary transition-colors"
                      >
                        {parentBreadcrumb.label}
                      </Link>
                    </>
                  )}
                  <ChevronRight size={10} aria-hidden="true" />
                  <span className="text-foreground font-medium">{languageLabel}</span>
                </nav>
                <h1 className="cjq-list-title text-lg md:text-xl font-semibold tracking-tight truncate">
                  {languageLabel} <span className="text-primary">Q&amp;A</span>
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 md:gap-3 flex-wrap justify-end shrink-0">
              <div className="hidden md:block">
                <SearchInput
                  ref={searchInputRef}
                  size="default"
                  shape="pill"
                  role="searchbox"
                  placeholder="Search questions…"
                  value={searchQuery}
                  onValueChange={setSearchQuery}
                  aria-label={`Search ${languageLabel} interview questions`}
                  shortcut="/"
                  containerClassName="w-48 lg:w-64"
                />
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowNotesPanel(true)}
                className="cjq-toolbar-btn gap-2 min-h-[36px] max-sm:min-h-11 shrink-0"
              >
                <StickyNote size={14} aria-hidden="true" />
                <span className="hidden sm:inline">Notes</span>
                {Object.keys(notesMap).length > 0 && (
                  <span className="cjq-filter-count tabular-nums">
                    {Object.keys(notesMap).length}
                  </span>
                )}
              </Button>

              <AppTooltip content="Toggle App Sidebar">
                <Button
                  variant="bare"
                  size="bare"
                  type="button"
                  onClick={toggleSidebar}
                  className="cjq-toolbar-btn w-9 h-9 rounded-lg flex items-center justify-center border shrink-0 transition-colors"
                  aria-label="Toggle App Sidebar"
                >
                  <PanelLeftOpen size={16} aria-hidden="true" />
                </Button>
              </AppTooltip>

              <SheetTrigger asChild>
                <Button
                  variant="bare"
                  size="bare"
                  type="button"
                  className="cjq-toolbar-btn w-9 h-9 rounded-lg flex items-center justify-center border shrink-0 lg:hidden transition-colors max-sm:min-h-11 max-sm:min-w-11"
                  aria-label="Open Topics"
                >
                  <BookOpen size={16} aria-hidden="true" />
                </Button>
              </SheetTrigger>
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
            <motion.div
              className="h-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>
        </div>
      </header>

      <div className="cjq-toolbar-divider shrink-0 px-4 md:px-6 border-b">
        <div className="md:hidden py-3">
          <SearchInput
            size="default"
            shape="pill"
            role="searchbox"
            placeholder="Search questions…"
            value={searchQuery}
            onValueChange={setSearchQuery}
            aria-label={`Search ${languageLabel} interview questions`}
          />
        </div>

        {trackLinks && trackLinks.length > 0 && (
          <nav
            aria-label="Track switcher"
            className="cjh-filter-pills py-2.5 border-b border-border/60 overflow-x-auto cjq-scrollbar-hide flex-nowrap"
          >
            {trackLinks.map((track) => (
              <Link
                key={track.id}
                href={track.href}
                aria-current={track.active ? "page" : undefined}
                className={`cjh-filter-pill shrink-0 ${
                  track.active ? "cjh-filter-pill--active" : ""
                }`}
              >
                <span>{track.label}</span>
                {track.count !== undefined && (
                  <span className="font-mono text-xs tabular-nums opacity-75">
                    {track.count}
                  </span>
                )}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-1 overflow-x-auto py-2 cjq-scrollbar-hide">
          {FILTER_OPTIONS.map((filter) => (
            <Button
              variant="bare"
              size="bare"
              key={filter.id}
              type="button"
              onClick={() => handleFilterClick(filter.id)}
              aria-pressed={activeFilter === filter.id}
              className="cjq-filter-tab"
            >
              {filter.isHot && (
                <Flame size={13} className="text-warning" aria-hidden="true" />
              )}
              {filter.label}
              {filter.id === "bookmarked" && bookmarkedIds.length > 0 && (
                <span className="cjq-filter-count tabular-nums">
                  ({bookmarkedIds.length})
                </span>
              )}
            </Button>
          ))}
          <span className="cjq-filter-count whitespace-nowrap shrink-0 ml-2 tabular-nums">
            {filteredEntries.length} of {totalQuestions} questions
          </span>
          {hasActiveFilters && (
            <Button
              variant="bare"
              size="bare"
              type="button"
              onClick={clearFilters}
              className="cjq-filter-reset shrink-0 ml-1"
            >
              <X size={12} aria-hidden="true" /> Clear Filters
            </Button>
          )}
        </div>
      </div>

      <div className="flex-1 flex relative" style={{ minHeight: 0 }}>
        <aside className="cjq-side hidden lg:block w-[240px] xl:w-[268px] shrink-0">
          <ScrollArea className="h-full">
            <div className="px-4 xl:px-5 py-4">
              <div className="cjq-side-head">
                <span>Topics</span>
                <span className="cjq-side-count">
                  {doneCount}/{totalQuestions}
                </span>
              </div>

              <nav className="cjq-side-list" aria-label={`${languageLabel} topics`}>
                <Button
                  variant="bare"
                  size="bare"
                  type="button"
                  onClick={() => handleTopicClick(null)}
                  aria-pressed={!selectedTopic}
                  className="cjq-side-link"
                >
                  <span className="cjq-side-link-row">
                    <span className="cjq-side-link-chip" aria-hidden="true">
                      <LayoutGrid size={15} strokeWidth={1.8} />
                    </span>
                    <span className="cjq-side-link-title">All Topics</span>
                  </span>
                </Button>

                {topics.map((topic) => {
                  const topicDone = topic.questions.filter((q) => doneMap[q.id]).length;
                  const topicTotal = topic.questions.length;
                  const pct =
                    topicTotal > 0 ? Math.round((topicDone / topicTotal) * 100) : 0;
                  const isActive = selectedTopic === topic.id;
                  const isComplete = topicTotal > 0 && topicDone === topicTotal;

                  return (
                    <Button
                      variant="bare"
                      size="bare"
                      key={topic.id}
                      type="button"
                      onClick={() => handleTopicClick(isActive ? null : topic.id)}
                      aria-pressed={isActive}
                      className={`cjq-side-link${
                        isComplete ? " cjq-side-link--complete" : ""
                      }`}
                    >
                      <span className="cjq-side-link-row">
                        <span className="cjq-side-link-chip" aria-hidden="true">
                          {isComplete ? (
                            <Check size={14} strokeWidth={2.4} />
                          ) : (
                            <span className="text-xs leading-none">{topic.icon}</span>
                          )}
                        </span>
                        <span className="cjq-side-link-title" title={topic.title}>
                          {topic.title}
                        </span>
                        {topicDone > 0 && (
                          <span className="cjq-side-link-num">
                            {topicDone}/{topicTotal}
                          </span>
                        )}
                      </span>
                      {pct > 0 && !isComplete && (
                        <span className="cjq-side-progress">
                          <span
                            className="cjq-side-progress-fill"
                            style={{ width: `${pct}%` }}
                          />
                        </span>
                      )}
                    </Button>
                  );
                })}
              </nav>
            </div>
          </ScrollArea>
        </aside>

        <main className="flex-1 min-w-0">
          <div className="w-full max-w-[1040px] mx-auto px-4 md:px-8 xl:px-10 py-8 pb-24 space-y-12">
            {!user && !authLoading && (
              <Alert className="rounded-[0.875rem] border border-warning/35 bg-warning/5 flex flex-wrap items-center justify-between gap-4">
                <AlertDescription className="text-sm text-foreground/85 flex-1 min-w-[220px]">
                  <strong className="font-semibold text-foreground">
                    Your progress isn&apos;t being saved.
                  </strong>{" "}
                  Sign in to keep completed questions, bookmarks and notes in sync
                  across devices.
                </AlertDescription>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => router.push("/auth")}
                  className="shrink-0 max-sm:min-h-11"
                >
                  Sign In
                </Button>
              </Alert>
            )}

            {groupedTopics.length === 0 && (
              <div className="flex flex-col items-center justify-center py-24 text-center rounded-[0.875rem] border border-border bg-card px-6">
                <div className="w-12 h-12 rounded-full bg-[var(--ag-tint)] text-primary flex items-center justify-center mb-4">
                  <Search size={22} aria-hidden="true" />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-1.5">
                  No questions found
                </h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  Try a different search or clear your filters.
                </p>
                {hasActiveFilters && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={clearFilters}
                    className="mt-5 max-sm:min-h-11"
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            )}

            {groupedTopics.map((group) => (
              <section key={group.topic.id} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border border-primary/20 bg-[var(--ag-tint)] text-primary text-base leading-none"
                      aria-hidden="true"
                    >
                      {group.topic.icon}
                    </span>
                    <h2 className="cjq-list-topic border-0 pb-0">
                      {group.topic.title}
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-muted-foreground tabular-nums shrink-0">
                    {group.entries.length} question
                    {group.entries.length !== 1 ? "s" : ""}
                    {selectedTopic && ` · filtered from ${group.topic.questions.length}`}
                  </span>
                </div>

                <div className="space-y-4">
                  {group.entries.map((entry) => (
                    <QuestionCard
                      key={entry.question.id}
                      entry={entry}
                      codeLanguage={codeLanguage}
                      detailPath={getDetailPath(entry.question)}
                      extraMeta={renderExtraMeta?.(entry)}
                      isDone={Boolean(doneMap[entry.question.id])}
                      hasNote={Boolean(notesMap[entry.question.id])}
                      isBookmarked={isBookmarked(entry.question.id)}
                      hasVisual={Boolean(hasVisualization?.(entry.question.id))}
                      activeView={solutionViewMap[entry.question.id] ?? null}
                      onToggleDone={handleToggleDone}
                      onToggleView={toggleSolutionView}
                      onOpenNote={openNote}
                      onToggleBookmark={handleToggleBookmark}
                      renderAnswer={renderAnswer}
                      renderVisualization={renderVisualization}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </main>
      </div>

      <SheetContent
        side="left"
        overlayClassName="z-[40] lg:hidden"
        showClose={false}
        aria-modal="true"
        className="z-[40] flex h-full w-[280px] flex-col gap-0 overflow-hidden border-r border-border bg-card p-0 shadow-overlay backdrop-blur-none sm:w-[320px] lg:hidden"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <BookOpen size={18} className="text-primary" aria-hidden="true" />
            <div>
              <SheetTitle className="font-display text-base font-semibold tracking-tight">
                Topics
              </SheetTitle>
              <SheetDescription className="sr-only">
                Browse {languageLabel} interview topics and questions.
              </SheetDescription>
            </div>
          </div>
          <SheetClose asChild>
            <Button
              variant="bare"
              size="bare"
              type="button"
              className="p-2 rounded-lg hover:bg-muted transition-colors border border-border min-h-11 min-w-11 flex items-center justify-center"
              aria-label="Close sidebar"
            >
              <X size={16} />
            </Button>
          </SheetClose>
        </div>

        <ScrollArea className="min-h-0 flex-1">
          <nav className="cjq-side-list p-4" aria-label={`${languageLabel} topics drawer`}>
            <Button
              variant="bare"
              size="bare"
              type="button"
              onClick={() => {
                handleTopicClick(null);
                setTopicSidebarOpen(false);
              }}
              aria-pressed={!selectedTopic}
              className="cjq-side-link"
            >
              <span className="cjq-side-link-row">
                <span className="cjq-side-link-chip" aria-hidden="true">
                  <LayoutGrid size={15} strokeWidth={1.8} />
                </span>
                <span className="cjq-side-link-title">All Topics</span>
              </span>
            </Button>

            {topics.map((topic) => {
              const topicDone = topic.questions.filter((q) => doneMap[q.id]).length;
              const topicTotal = topic.questions.length;
              const pct =
                topicTotal > 0 ? Math.round((topicDone / topicTotal) * 100) : 0;
              const isActive = selectedTopic === topic.id;
              const isComplete = topicTotal > 0 && topicDone === topicTotal;

              return (
                <Button
                  variant="bare"
                  size="bare"
                  key={topic.id}
                  type="button"
                  onClick={() => {
                    handleTopicClick(isActive ? null : topic.id);
                    setTopicSidebarOpen(false);
                  }}
                  aria-pressed={isActive}
                  className={`cjq-side-link${
                    isComplete ? " cjq-side-link--complete" : ""
                  }`}
                >
                  <span className="cjq-side-link-row">
                    <span className="cjq-side-link-chip" aria-hidden="true">
                      {isComplete ? (
                        <Check size={14} strokeWidth={2.4} />
                      ) : (
                        <span className="text-xs leading-none">{topic.icon}</span>
                      )}
                    </span>
                    <span className="cjq-side-link-title" title={topic.title}>
                      {topic.title}
                    </span>
                    {topicDone > 0 && (
                      <span className="cjq-side-link-num">
                        {topicDone}/{topicTotal}
                      </span>
                    )}
                  </span>
                  {pct > 0 && !isComplete && (
                    <span className="cjq-side-progress">
                      <span
                        className="cjq-side-progress-fill"
                        style={{ width: `${pct}%` }}
                      />
                    </span>
                  )}
                </Button>
              );
            })}
          </nav>
        </ScrollArea>
      </SheetContent>

      <AnimatePresence>
        {activeNoteId && (
          <DraggableNoteEditor
            questionTitle={
              allQuestions.find((q) => q.question.id === activeNoteId)?.question
                .question ?? "Note"
            }
            value={noteDraft}
            onChange={setNoteDraft}
            onClose={() => setActiveNoteId(null)}
            onSave={handleSaveNote}
            isSaving={upsertingId === activeNoteId}
          />
        )}
      </AnimatePresence>

      <InterviewNotesDrawer
        open={showNotesPanel}
        onClose={() => setShowNotesPanel(false)}
        notesMap={notesMap}
        getQuestionMeta={(id) => {
          const entry = allQuestions.find((q) => q.question.id === id);
          return entry
            ? {
                title: entry.question.question,
                href: getDetailPath(entry.question),
              }
            : { title: id };
        }}
        deletingNoteId={deletingNoteId}
        onDeleteNote={handleDeleteNoteFromPanel}
        onDownloadPdf={handleDownloadPdf}
      />
      </div>
    </Sheet>
  );
}
