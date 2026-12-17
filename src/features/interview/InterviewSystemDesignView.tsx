"use client";

import type { ReactNode } from "react";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  BarChart2,
  BookOpen,
  Check,
  ChevronRight,
  Code2,
  FileText,
  LayoutGrid,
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
import { DiagramRenderer } from "@/components/DiagramRenderer";
import { DraggableNoteEditor } from "@/components/DraggableNoteEditor";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import {
  systemDesignTopics,
  type SystemDesignQuestion,
} from "@/data/systemDesignInterviewData";
import { supabase } from "@/integrations/supabase/client";
import { exportNotesPdf } from "./exportNotesPdf";
import { InterviewNotesDrawer } from "./InterviewNotesDrawer";
import "@/styles/core-java-interview.css";

type SolutionView = "theory" | "code" | "visual" | null;

interface QuestionCardProps {
  question: SystemDesignQuestion;
  idx: number;
  isDone: boolean;
  hasNote: boolean;
  activeView: SolutionView;
  onToggleDone: (id: string) => void;
  onToggleView: (id: string, view: Exclude<SolutionView, null>) => void;
  onOpenNote: (id: string) => void;
}

function renderTheoryContent(text: string) {
  const lines = text.split("\n").filter((l) => l.trim() !== "");
  return (
    <div className="space-y-4">
      {lines.map((line, i) => {
        const parts: ReactNode[] = [];
        const regex = /(\*\*(.+?)\*\*)/g;
        let last = 0;
        let m: RegExpExecArray | null;
        let k = 0;
        while ((m = regex.exec(line)) !== null) {
          if (m.index > last) parts.push(line.slice(last, m.index));
          parts.push(
            <strong key={k++} className="font-semibold text-foreground">
              {m[2]}
            </strong>,
          );
          last = m.index + m[0].length;
        }
        if (last < line.length) parts.push(line.slice(last));
        const content = parts.length ? parts : line;
        if (
          line.startsWith("**") &&
          line.endsWith("**") &&
          line.indexOf("**", 2) === line.length - 2
        ) {
          return (
            <p key={i} className="text-[1.0625rem] font-semibold text-primary mt-5 mb-2">
              {line.replace(/\*\*/g, "")}
            </p>
          );
        }
        return (
          <p key={i} className="text-[1rem] leading-[1.9] text-foreground/90">
            {content}
          </p>
        );
      })}
    </div>
  );
}

const _QuestionCard = ({
  question,
  idx,
  isDone,
  hasNote,
  activeView,
  onToggleDone,
  onToggleView,
  onOpenNote,
}: QuestionCardProps) => {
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
            title={isDone ? "Mark undone" : "Mark as done"}
            aria-pressed={isDone}
            aria-label={isDone ? "Mark as not done" : "Mark as done"}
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
                Q{String(idx + 1).padStart(2, "0")}
              </span>
              {isDone && (
                <Badge className="text-xs font-medium text-success bg-success/10 rounded-full border-transparent">
                  Done
                </Badge>
              )}
              {hasNote && (
                <Badge className="text-xs font-medium text-warning bg-warning/10 rounded-full border-transparent">
                  Note Added
                </Badge>
              )}
              {question.diagram && (
                <Badge variant="outline" className="text-xs font-medium rounded-full">
                  Visual
                </Badge>
              )}
            </div>
            <h3
              className={`font-display text-lg md:text-xl font-semibold leading-snug tracking-tight mb-2 ${
                isDone ? "text-muted-foreground" : "text-foreground"
              }`}
            >
              {question.question}
            </h3>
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
                <FileText size={14} aria-hidden="true" /> Theory
              </Button>
              {question.diagram && (
                <Button
                  type="button"
                  variant={activeView === "visual" ? "accent" : "outline"}
                  size="sm"
                  onClick={() => onToggleView(question.id, "visual")}
                  aria-expanded={activeView === "visual"}
                  className="max-sm:min-h-11"
                >
                  <BarChart2 size={14} aria-hidden="true" /> Visual
                </Button>
              )}
              {question.code && (
                <Button
                  type="button"
                  variant={activeView === "code" ? "accent" : "outline"}
                  size="sm"
                  onClick={() => onToggleView(question.id, "code")}
                  aria-expanded={activeView === "code"}
                  className="max-sm:min-h-11"
                >
                  <Code2 size={14} aria-hidden="true" /> Code
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenNote(question.id)}
                aria-label={hasNote ? "Edit note" : "Add note"}
                className={`max-sm:min-h-11 ${
                  hasNote
                    ? "border-warning/40 bg-warning/10 text-warning hover:bg-warning/15 hover:text-warning"
                    : ""
                }`}
              >
                <StickyNote size={14} aria-hidden="true" />{" "}
                {hasNote ? "Edit Note" : "Add Note"}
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
                  {renderTheoryContent(question.answer)}
                </div>
              )}
              {activeView === "visual" && question.diagram && (
                <div className="rounded-xl border border-border bg-card p-4 overflow-x-auto">
                  <DiagramRenderer diagram={question.diagram} />
                </div>
              )}
              {activeView === "code" && question.code && (
                <div className="rounded-xl overflow-hidden border border-border">
                  <CodeBlock
                    surface="reader"
                    language={question.codeLanguage || "java"}
                    code={question.code}
                    title="Example"
                  />
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
};

function areCardsEqual(prev: QuestionCardProps, next: QuestionCardProps) {
  return (
    prev.isDone === next.isDone &&
    prev.hasNote === next.hasNote &&
    prev.activeView === next.activeView &&
    prev.question.id === next.question.id &&
    prev.idx === next.idx
  );
}

const QuestionCard = memo(_QuestionCard, areCardsEqual);

export default function InterviewSystemDesignView({
  language: languageProp,
}: {
  language?: string;
}) {
  const params = useParams<{ language?: string }>();
  const language = languageProp ?? params.language;
  const router = useRouter();
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();
  const backRoute = language ? `/interview/${language}` : "/interview";

  const [doneMap, setDoneMap] = useState<Record<string, boolean>>({});
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [solutionViewMap, setSolutionViewMap] = useState<
    Record<string, SolutionView>
  >({});
  const [showOnlyUndone, setShowOnlyUndone] = useState(false);
  const [topicSidebarOpen, setTopicSidebarOpen] = useState(false);
  const [upsertingId, setUpsertingId] = useState<string | null>(null);
  const [showNotesPanel, setShowNotesPanel] = useState(false);
  const [deletingNoteId, setDeletingNoteId] = useState<string | null>(null);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  const { setOpen: setGlobalSidebarOpen, toggleSidebar } = useSidebar();
  const sidebarWasOpen = useRef<boolean | null>(null);

  useEffect(() => {
    const sidebarEl = document.querySelector('[data-sidebar="sidebar"]');
    const isExpanded = sidebarEl?.closest('[data-state="expanded"]') !== null;
    sidebarWasOpen.current = isExpanded;
    setGlobalSidebarOpen(false);
    return () => {
      if (sidebarWasOpen.current) setGlobalSidebarOpen(true);
    };
  }, [setGlobalSidebarOpen]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery), 300);
    return () => clearTimeout(t);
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
      if (e.key === "Escape" && !e.defaultPrevented) {
        if (activeNoteId) setActiveNoteId(null);
        if (showNotesPanel) setShowNotesPanel(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [activeNoteId, showNotesPanel]);

  useEffect(() => {
    const hash =
      typeof window !== "undefined" ? window.location.hash.replace("#", "") : "";
    if (!hash) return;
    const timer = setTimeout(() => {
      const el = document.getElementById(hash);
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: y, behavior: "smooth" });
        setSolutionViewMap((prev) => ({ ...prev, [hash]: "theory" }));
      }
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setDoneMap({});
      setNotesMap({});
      return;
    }
    (async () => {
      const { data, error } = await supabase
        .from("system_design_user_state")
        .select("question_id, notes, is_completed")
        .eq("user_id", user.id);
      if (error) {
        console.warn("Could not load system_design_user_state:", error.message);
        return;
      }
      const done: Record<string, boolean> = {};
      const notes: Record<string, string> = {};
      for (const row of data ?? []) {
        if (row.is_completed) done[row.question_id] = true;
        if (row.notes) notes[row.question_id] = row.notes;
      }
      setDoneMap(done);
      setNotesMap(notes);
    })();
  }, [authLoading, user]);

  const requireLogin = useCallback(
    (action: string) => {
      toast({
        title: "Please sign in",
        description: `Login required to ${action}.`,
        variant: "destructive",
      });
      router.push("/auth");
    },
    [router, toast],
  );

  const upsertUserState = useCallback(
    async (
      questionId: string,
      patch: Partial<{ notes: string; is_completed: boolean }>,
    ) => {
      if (!user) {
        requireLogin("save progress");
        return false;
      }
      setUpsertingId(questionId);
      const { error } = await supabase
        .from("system_design_user_state")
        .upsert(
          { user_id: user.id, question_id: questionId, ...patch },
          { onConflict: "user_id,question_id" },
        );
      setUpsertingId(null);
      if (error) {
        toast({
          title: "Save failed",
          description: error.message,
          variant: "destructive",
        });
        return false;
      }
      return true;
    },
    [user, requireLogin, toast],
  );

  const toggleDone = useCallback(
    async (id: string) => {
      setDoneMap((prev) => {
        const next = !prev[id];
        upsertUserState(id, { is_completed: next }).then((ok) => {
          if (!ok) setDoneMap((p) => ({ ...p, [id]: !next }));
        });
        return { ...prev, [id]: next };
      });
    },
    [upsertUserState],
  );

  const openNote = useCallback(
    (id: string) => {
      setActiveNoteId(id);
      setNoteDraft(notesMap[id] || "");
    },
    [notesMap],
  );

  const saveNote = async () => {
    if (!activeNoteId) return;
    const ok = await upsertUserState(activeNoteId, { notes: noteDraft });
    if (ok) {
      setNotesMap((prev) => ({ ...prev, [activeNoteId]: noteDraft }));
      setActiveNoteId(null);
      setNoteDraft("");
    }
  };

  const deleteNoteFromPanel = async (id: string) => {
    setDeletingNoteId(id);
    const ok = await upsertUserState(id, { notes: "" });
    if (ok) {
      setNotesMap((prev) => {
        const n = { ...prev };
        delete n[id];
        return n;
      });
    }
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

  const totalQuestions = useMemo(
    () => systemDesignTopics.reduce((s, t) => s + t.questions.length, 0),
    [],
  );
  const doneCount = useMemo(
    () => Object.values(doneMap).filter(Boolean).length,
    [doneMap],
  );
  const progressPct =
    totalQuestions > 0 ? Math.round((doneCount / totalQuestions) * 100) : 0;

  const filteredTopics = useMemo(() => {
    if (!debouncedSearch.trim() && !showOnlyUndone) return systemDesignTopics;
    const q = debouncedSearch.toLowerCase().trim();
    return systemDesignTopics
      .map((topic) => ({
        ...topic,
        questions: topic.questions.filter((question) => {
          const matchesSearch =
            !q ||
            question.question.toLowerCase().includes(q) ||
            question.answer.toLowerCase().includes(q);
          const matchesUndone = !showOnlyUndone || !doneMap[question.id];
          return matchesSearch && matchesUndone;
        }),
      }))
      .filter((t) => t.questions.length > 0);
  }, [debouncedSearch, showOnlyUndone, doneMap]);

  const handleTopicClick = (topicId: string) => {
    setSelectedTopic((prev) => {
      const next = prev === topicId ? null : topicId;
      if (next) {
        setTimeout(() => {
          const el = document.getElementById(`topic-${next}`);
          if (el) {
            window.scrollTo({
              top: el.getBoundingClientRect().top + window.scrollY - 80,
              behavior: "smooth",
            });
          }
        }, 100);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return next;
    });
  };

  const allQuestions = useMemo(
    () => systemDesignTopics.flatMap((t) => t.questions),
    [],
  );

  const handleDownloadPdf = useCallback(() => {
    const items = Object.entries(notesMap)
      .filter(([, note]) => Boolean(note))
      .map(([id, note]) => ({
        title: allQuestions.find((q) => q.id === id)?.question ?? id,
        note,
      }));
    void exportNotesPdf(
      "System Design Interview Notes",
      "System-Design-Notes.pdf",
      items,
    );
  }, [allQuestions, notesMap]);

  const visibleQuestionCount = useMemo(
    () =>
      filteredTopics
        .filter((t) => !selectedTopic || t.id === selectedTopic)
        .reduce((sum, t) => sum + t.questions.length, 0),
    [filteredTopics, selectedTopic],
  );
  const hasActiveFilters =
    Boolean(selectedTopic) || Boolean(searchQuery.trim()) || showOnlyUndone;

  return (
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
                  {language && (
                    <>
                      <ChevronRight size={10} aria-hidden="true" />
                      <Link
                        href={backRoute}
                        className="uppercase hover:text-primary transition-colors"
                      >
                        {language}
                      </Link>
                    </>
                  )}
                  <ChevronRight size={10} aria-hidden="true" />
                  <span className="text-foreground font-medium">System Design</span>
                </nav>
                <h1 className="cjq-list-title text-lg md:text-xl font-semibold tracking-tight truncate">
                  System <span className="text-primary">Design</span>
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 md:gap-3 flex-wrap justify-end shrink-0">
              <div className="hidden md:block">
                <SearchInput
                  type="text"
                  size="default"
                  shape="pill"
                  placeholder="Search questions…"
                  aria-label="Search system design questions"
                  value={searchQuery}
                  onValueChange={setSearchQuery}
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
                  aria-label="Toggle Sidebar"
                >
                  <PanelLeftOpen size={16} aria-hidden="true" />
                </Button>
              </AppTooltip>

              <Sheet
                open={topicSidebarOpen}
                onOpenChange={setTopicSidebarOpen}
              >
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
                <SheetContent
                  side="left"
                  showClose={false}
                  aria-modal="true"
                  overlayClassName="lg:hidden"
                  className="flex h-full w-[280px] max-w-[85vw] flex-col overflow-hidden border-r border-border bg-card p-0 shadow-overlay backdrop-blur-none lg:hidden sm:max-w-[280px]"
                >
                  <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4">
                    <div className="flex items-center gap-2.5">
                      <BookOpen size={18} className="text-primary" aria-hidden="true" />
                      <div>
                        <SheetTitle className="font-display text-base font-semibold tracking-tight">
                          Topics
                        </SheetTitle>
                        <SheetDescription className="sr-only">
                          Choose a topic to filter the system design questions.
                        </SheetDescription>
                      </div>
                    </div>
                    <SheetClose asChild>
                      <Button
                        variant="bare"
                        size="bare"
                        type="button"
                        className="p-2 rounded-lg hover:bg-muted transition-colors border border-border min-h-11 min-w-11 flex items-center justify-center"
                        aria-label="Close topics drawer"
                      >
                        <X size={16} />
                      </Button>
                    </SheetClose>
                  </div>
                  <ScrollArea className="min-h-0 flex-1">
                    <div className="cjq-side-list p-4 space-y-1.5">
                      {systemDesignTopics.map((topic) => {
                        const topicDone = topic.questions.filter(
                          (q) => doneMap[q.id],
                        ).length;
                        const topicTotal = topic.questions.length;
                        const pct =
                          topicTotal > 0
                            ? Math.round((topicDone / topicTotal) * 100)
                            : 0;
                        const isActive = selectedTopic === topic.id;
                        const isComplete = topicTotal > 0 && topicDone === topicTotal;
                        return (
                          <Button
                            variant="bare"
                            size="bare"
                            key={topic.id}
                            type="button"
                            onClick={() => {
                              handleTopicClick(topic.id);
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
                                  <span className="text-xs leading-none">
                                    {topic.icon}
                                  </span>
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
                    </div>
                  </ScrollArea>
                </SheetContent>
              </Sheet>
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
            type="text"
            size="default"
            shape="pill"
            placeholder="Search questions…"
            aria-label="Search system design questions"
            value={searchQuery}
            onValueChange={setSearchQuery}
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto py-2 cjq-scrollbar-hide">
          <Button
            variant="bare"
            size="bare"
            type="button"
            onClick={() => setShowOnlyUndone(false)}
            aria-pressed={!showOnlyUndone}
            className="cjq-filter-tab"
          >
            Show All
          </Button>
          <Button
            variant="bare"
            size="bare"
            type="button"
            onClick={() => setShowOnlyUndone(true)}
            aria-pressed={showOnlyUndone}
            className="cjq-filter-tab"
          >
            Undone Only
          </Button>
          <span className="cjq-filter-count whitespace-nowrap shrink-0 ml-2 tabular-nums">
            {visibleQuestionCount} of {totalQuestions} questions
          </span>
          {hasActiveFilters && (
            <Button
              variant="bare"
              size="bare"
              type="button"
              onClick={() => {
                setSearchQuery("");
                setShowOnlyUndone(false);
                setSelectedTopic(null);
              }}
              className="cjq-filter-reset shrink-0 ml-1"
            >
              <X size={12} aria-hidden="true" /> Clear Filters
            </Button>
          )}
        </div>
      </div>

      <div className="flex-1 flex relative" style={{ minHeight: 0 }}>
        <aside className="cjq-side hidden lg:flex w-[240px] xl:w-[268px] shrink-0 flex-col">
          <div className="cjq-side-head px-4 xl:px-5 pt-4">
            <span>Topics</span>
            <span className="cjq-side-count">
              {doneCount}/{totalQuestions}
            </span>
          </div>
          <div className="cjq-side-scroll px-4 xl:px-5 pb-4">
            <nav className="cjq-side-list" aria-label="System design topics">
              <Button
                variant="bare"
                size="bare"
                type="button"
                onClick={() => setSelectedTopic(null)}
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

              {systemDesignTopics.map((topic) => {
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
                    onClick={() => handleTopicClick(topic.id)}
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
                          <span className="text-xs leading-none">
                            {topic.icon}
                          </span>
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
        </aside>

        <main className="flex-1 min-w-0">
          <div className="w-full max-w-[1040px] mx-auto px-4 md:px-8 xl:px-10 py-8 pb-24 space-y-12">
            {!user && !authLoading && (
              <Alert className="rounded-[0.875rem] border border-warning/35 bg-warning/5 flex flex-wrap items-center justify-between gap-4">
                <AlertDescription className="text-sm text-foreground/85 flex-1 min-w-[220px]">
                  <strong className="font-semibold text-foreground">
                    Your progress isn&apos;t being saved.
                  </strong>{" "}
                  Sign in to permanently save your progress and notes across devices.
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

            {filteredTopics.length === 0 && (
              <div className="flex flex-col items-center justify-center py-24 text-center rounded-[0.875rem] border border-border bg-card px-6">
                <div className="w-12 h-12 rounded-full bg-[var(--ag-tint)] text-primary flex items-center justify-center mb-4">
                  <Search size={22} aria-hidden="true" />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-1.5">
                  No questions found
                </h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  Try adjusting your search or removing filters.
                </p>
                {hasActiveFilters && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearchQuery("");
                      setShowOnlyUndone(false);
                      setSelectedTopic(null);
                    }}
                    className="mt-5 max-sm:min-h-11"
                  >
                    Clear all filters
                  </Button>
                )}
              </div>
            )}

            {filteredTopics.map((topic) => {
              if (selectedTopic && topic.id !== selectedTopic) return null;
              const topicDone = topic.questions.filter((q) => doneMap[q.id]).length;
              return (
                <section
                  key={topic.id}
                  id={`topic-${topic.id}`}
                  className="space-y-4 scroll-mt-24"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border border-primary/20 bg-[var(--ag-tint)] text-primary text-base leading-none"
                        aria-hidden="true"
                      >
                        {topic.icon}
                      </span>
                      <h2 className="cjq-list-topic border-0 pb-0">
                        {topic.title}
                      </h2>
                    </div>
                    <span className="font-mono text-xs text-muted-foreground tabular-nums shrink-0">
                      {topicDone}/{topic.questions.length} completed
                    </span>
                  </div>

                  <div className="space-y-4">
                    {topic.questions.map((question, idx) => (
                      <div key={question.id} id={question.id}>
                        <QuestionCard
                          question={question}
                          idx={idx}
                          isDone={Boolean(doneMap[question.id])}
                          hasNote={Boolean(notesMap[question.id])}
                          activeView={solutionViewMap[question.id] ?? null}
                          onToggleDone={toggleDone}
                          onToggleView={toggleSolutionView}
                          onOpenNote={openNote}
                        />
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </main>
      </div>

      <AnimatePresence>
        {activeNoteId && (
          <DraggableNoteEditor
            questionTitle={
              allQuestions.find((q) => q.id === activeNoteId)?.question ?? "Note"
            }
            value={noteDraft}
            onChange={setNoteDraft}
            onClose={() => setActiveNoteId(null)}
            onSave={saveNote}
            isSaving={Boolean(upsertingId)}
          />
        )}
      </AnimatePresence>

      <InterviewNotesDrawer
        open={showNotesPanel}
        onClose={() => setShowNotesPanel(false)}
        notesMap={notesMap}
        getQuestionMeta={(id) => ({
          title: allQuestions.find((q) => q.id === id)?.question ?? id,
        })}
        deletingNoteId={deletingNoteId}
        onDeleteNote={deleteNoteFromPanel}
        onEditNote={openNote}
        onDownloadPdf={handleDownloadPdf}
      />
    </div>
  );
}
