"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useSearchParams, useRouter } from "next/navigation";
import type { ImperativePanelHandle } from "react-resizable-panels";
import { useAuth } from "@/contexts/AuthContext";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable";
import { createInitialState, workspaceReducer } from "./state/reducer";
import { usePlaygroundProblem } from "./usePlaygroundProblem";
import { useProblemDrafts } from "./useProblemDrafts";
import { useCodeExecution } from "./useCodeExecution";
import { useEditorSettings } from "./useEditorSettings";
import { useSubmissions } from "./useSubmissions";
import { EditorSettingsDialog } from "./EditorSettingsDialog";
import { PLAYGROUND_CATALOG } from "./catalog";
import { PLAYGROUND_LANGUAGES } from "./types";
import type { PlaygroundLanguage, PlaygroundTestCase, ProblemStatus } from "./types";
import { WorkspaceHeader } from "./WorkspaceHeader";
import { ProblemPane, type ProblemPaneTab } from "./ProblemPane";
import { ProblemBrowser } from "./ProblemBrowser";
import { EditorPane } from "./EditorPane";
import { ResultsPane, type ResultsPaneTab } from "./ResultsPane";
import { ActionBar } from "./ActionBar";
import { MobileTabs, type MobileTab } from "./MobileTabs";
import { ShortcutsDialog } from "./ShortcutsDialog";

const DEFAULT_CODE: Record<PlaygroundLanguage, string> = {
  java: `class Solution {\n    // Write your solution here\n}`,
  python: `class Solution:\n    def solve(self):\n        pass\n`,
  cpp: `class Solution {\npublic:\n    // Write your solution here\n};\n`,
  javascript: `// JavaScript is not executable in this deployment.\n`,
};

const DEFAULT_THEME = "leetcode-dark";

function starterFor(
  problem: { starterCode: Partial<Record<PlaygroundLanguage, string>> } | null,
  language: PlaygroundLanguage,
): string {
  return problem?.starterCode?.[language] ?? DEFAULT_CODE[language];
}

export function PlaygroundProvider({ children }: { children?: ReactNode }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const isMobile = useMediaQuery("(max-width: 767px)");

  const problemSlug = searchParams.get("problem");
  const [state, dispatch] = useReducer(workspaceReducer, undefined, createInitialState);
  const { load } = usePlaygroundProblem();
  const { saveDraft, loadLocalDraft, loadCloudDraft, clearLocalDraft } =
    useProblemDrafts(user?.id ?? null);

  const [browserOpen, setBrowserOpen] = useState(!problemSlug);
  const [mobileTab, setMobileTab] = useState<MobileTab>("problem");
  const [fullscreen, setFullscreen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [statusByProblemId, setStatusByProblemId] = useState<Record<string, ProblemStatus>>({});
  const { settings: editorSettings, update: updateEditorSettings } = useEditorSettings(user?.id ?? null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { submissions, record: recordSubmission } = useSubmissions(user?.id ?? null);
  const [problemTab, setProblemTab] = useState<ProblemPaneTab>("description");
  const [resultsTab, setResultsTab] = useState<ResultsPaneTab>("testcase");
  const [consoleOpen, setConsoleOpen] = useState(true);
  const consolePanelRef = useRef<ImperativePanelHandle>(null);
  const themeId = editorSettings.themeId;
  const fontSize = editorSettings.fontSize;
  const tabSize = editorSettings.tabSize;
  const relativeLineNumbers = editorSettings.relativeLineNumbers;

  const loadedSlugRef = useRef<string | null>(null);
  /** Guards the one-time auto-open of the problem browser on first mount. */
  const initialBrowserOpenedRef = useRef(false);
  /** Which mode the in-flight request is in, so onFinish can record correctly. */
  const executionModeRef = useRef<"run" | "submit">("run");

  // ── Load the problem named in the URL ────────────────────────────────────
  useEffect(() => {
    if (!problemSlug) {
      // Only open the browser on first mount with no slug. Re-running this
      // effect (e.g. after the learner closes the panel) must not reopen it.
      if (!initialBrowserOpenedRef.current) {
        initialBrowserOpenedRef.current = true;
        setBrowserOpen(true);
      }
      return;
    }
    if (loadedSlugRef.current === problemSlug) return;
    loadedSlugRef.current = problemSlug;

    let cancelled = false;
    let settled = false;
    dispatch({ type: "problem/loading", slug: problemSlug });

    void (async () => {
      const problem = await load(problemSlug);
      if (cancelled) return;
      if (!problem) {
        settled = true;
        dispatch({ type: "problem/error", message: `Couldn't load “${problemSlug}”.` });
        return;
      }

      // Restore the draft for the default language, or fall back to starter.
      // Local first (synchronous); the cloud mirror only when local is empty.
      const language = state.language;
      let draft = loadLocalDraft(problem.id, language);
      if (!draft) {
        draft = await loadCloudDraft(problem.id, language);
        if (cancelled) return;
      }
      const code = draft?.code ?? starterFor(problem, language);
      const testCases: PlaygroundTestCase[] =
        problem.testCases.length > 0
          ? problem.testCases
          : [{ id: "custom-1", input: "", expectedOutput: undefined, visible: true }];

      settled = true;
      dispatch({ type: "problem/loaded", problem, code, testCases });
      setProblemTab("description");
      setResultsTab("testcase");
      setBrowserOpen(false);
    })();

    return () => {
      cancelled = true;
      // A run cancelled before it settled (React StrictMode's second effect
      // pass, or the draft callbacks changing when auth resolves) must not
      // leave the slug marked as loaded, or the re-run would skip the load.
      if (!settled && loadedSlugRef.current === problemSlug) {
        loadedSlugRef.current = null;
      }
    };
  }, [problemSlug, load, loadLocalDraft, loadCloudDraft, state.language]);

  // ── Solved / attempted state from the shared practice table ──────────────
  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    void (async () => {
      try {
        const { data } = await supabase
          .from("practice_problem_user_state")
          .select("problem_id, is_completed")
          .eq("user_id", user.id);
        if (cancelled || !data) return;
        const map: Record<string, ProblemStatus> = {};
        for (const row of data) {
          if (row.is_completed) map[row.problem_id] = "solved";
        }
        setStatusByProblemId(map);
      } catch {
        /* progress is a nicety, not a blocker */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  // ── Autosave drafts ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!state.problem) return;
    const timer = setTimeout(() => {
      saveDraft(state.problem!.id, state.language, {
        code: state.code,
        updatedAt: Date.now(),
        testCases: state.testCases.map((tc) => ({
          id: tc.id,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
        })),
      });
    }, 500);
    return () => clearTimeout(timer);
  }, [state.problem, state.language, state.code, state.testCases, saveDraft]);

  // ── Execution ────────────────────────────────────────────────────────────
  const { run, cancel } = useCodeExecution({
    problemSlug: state.problem?.slug ?? null,
    language: state.language,
    code: state.code,
    codeVersion: state.codeVersion,
    testCases: state.testCases,
    onStart: (requestId, mode, key) =>
      dispatch({ type: "execution/started", requestId, mode, key }),
    onFinish: (requestId, result) => {
      dispatch({ type: "execution/finished", requestId, result });
      // Submissions are recorded only for Submit, never for Run.
      if (state.problem && executionModeRef.current === "submit") {
        recordSubmission(
          state.problem.id,
          state.problem.slug,
          state.language,
          state.code,
          result,
        );
      }
    },
    onFail: (requestId, message) =>
      dispatch({ type: "execution/failed", requestId, message }),
    onCancel: () => dispatch({ type: "execution/cancelled" }),
  });

  const languageMeta = PLAYGROUND_LANGUAGES.find((l) => l.id === state.language);
  const executable = languageMeta?.executable ?? false;

  // ── Console (bottom-right card) open / collapsed ─────────────────────────
  /**
   * The panel library throws from `isCollapsed()` until the group has measured
   * its layout (first paint, or an environment without layout such as jsdom).
   * Treat "not measured yet" as "not collapsed".
   */
  const isConsoleCollapsed = useCallback((): boolean => {
    try {
      return consolePanelRef.current?.isCollapsed() ?? false;
    } catch {
      return false;
    }
  }, []);

  const toggleConsole = useCallback(() => {
    const panel = consolePanelRef.current;
    if (!panel) return;
    try {
      if (isConsoleCollapsed()) panel.expand();
      else panel.collapse();
    } catch {
      /* layout not measured yet; nothing to toggle */
    }
  }, [isConsoleCollapsed]);

  /** Running something must show its output, so open the console first. */
  const revealResult = useCallback(() => {
    setResultsTab("result");
    if (isMobile) {
      setMobileTab("results");
      return;
    }
    if (isConsoleCollapsed()) {
      try {
        consolePanelRef.current?.expand();
      } catch {
        /* layout not measured yet */
      }
    }
  }, [isMobile, isConsoleCollapsed]);

  const handleRun = useCallback(() => {
    executionModeRef.current = "run";
    revealResult();
    void run("run", state.activeTestCaseId ?? undefined);
  }, [run, state.activeTestCaseId, revealResult]);

  const handleSubmit = useCallback(() => {
    executionModeRef.current = "submit";
    revealResult();
    void run("submit");
  }, [run, revealResult]);

  // `consoleOpen` needs no initial sync: when a saved layout restores the
  // console collapsed, the panel group fires `onCollapse` on its first layout.

  // ── Navigation between problems ──────────────────────────────────────────
  const currentIndex = useMemo(
    () => PLAYGROUND_CATALOG.findIndex((e) => e.slug === state.problem?.slug),
    [state.problem?.slug],
  );

  const goToSlug = useCallback(
    (slug: string) => {
      cancel();
      loadedSlugRef.current = null;
      router.replace(`/playground?problem=${encodeURIComponent(slug)}`);
    },
    [router, cancel],
  );

  const handleSelect = useCallback(
    (slug: string) => {
      setBrowserOpen(false);
      goToSlug(slug);
    },
    [goToSlug],
  );

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) goToSlug(PLAYGROUND_CATALOG[currentIndex - 1].slug);
  }, [currentIndex, goToSlug]);

  const handleNext = useCallback(() => {
    if (currentIndex >= 0 && currentIndex < PLAYGROUND_CATALOG.length - 1) {
      goToSlug(PLAYGROUND_CATALOG[currentIndex + 1].slug);
    }
  }, [currentIndex, goToSlug]);

  // ── Language switch ──────────────────────────────────────────────────────
  const handleLanguageChange = useCallback(
    (language: PlaygroundLanguage) => {
      if (!state.problem) return;
      const draft = loadLocalDraft(state.problem.id, language);
      const code = draft?.code ?? starterFor(state.problem, language);
      dispatch({ type: "language/changed", language, code });
    },
    [state.problem, loadLocalDraft],
  );

  const handleReset = useCallback(() => {
    if (!state.problem) return;
    // Reset is destructive: confirm before discarding the learner's code.
    const confirmed = window.confirm(
      "Reset the code to the starter template? Your current code for this language will be discarded.",
    );
    if (!confirmed) return;
    clearLocalDraft(state.problem.id, state.language);
    dispatch({
      type: "code/changed",
      code: starterFor(state.problem, state.language),
    });
  }, [state.problem, state.language, clearLocalDraft]);

  // ── Keyboard shortcuts ───────────────────────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      // Monaco owns its own bindings; only fire when focus is outside it.
      if (target?.closest(".monaco-editor")) return;

      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;

      if (e.key === "Enter" && e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      } else if (e.key === "Enter") {
        e.preventDefault();
        handleRun();
      } else if (e.key.toLowerCase() === "b") {
        e.preventDefault();
        setBrowserOpen((v) => !v);
      } else if (e.key.toLowerCase() === "j") {
        e.preventDefault();
        if (isMobile) {
          setMobileTab((t) => (t === "results" ? "code" : "results"));
        } else {
          toggleConsole();
        }
      } else if (e.key === "/") {
        e.preventDefault();
        setShortcutsOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleRun, handleSubmit, isMobile, toggleConsole]);

  const problem = state.problem;

  // ── Panes ────────────────────────────────────────────────────────────────
  // Built once and placed by either the desktop or the mobile layout below.
  const problemPane = problem ? (
    <ProblemPane
      problem={problem}
      tab={problemTab}
      onTabChange={setProblemTab}
      submissions={submissions}
      onRestoreSubmission={(code) => dispatch({ type: "code/changed", code })}
    />
  ) : null;

  const editorPane = (
    <EditorPane
      code={state.code}
      language={state.language}
      themeId={themeId}
      fontSize={fontSize}
      tabSize={tabSize}
      relativeLineNumbers={relativeLineNumbers}
      fullscreen={fullscreen}
      onCodeChange={(code) => dispatch({ type: "code/changed", code })}
      onLanguageChange={handleLanguageChange}
      onReset={handleReset}
      onToggleFullscreen={() => setFullscreen((v) => !v)}
      onOpenSettings={() => setSettingsOpen(true)}
      diagnostics={state.execution.result?.compileDiagnostics}
    />
  );

  const resultsPane = (
    <ResultsPane
      testCases={state.testCases}
      activeTestCaseId={state.activeTestCaseId}
      execution={state.execution}
      tab={resultsTab}
      onTabChange={setResultsTab}
      onSelectCase={(id) => dispatch({ type: "testcase/selected", id })}
      onAddCase={() =>
        dispatch({
          type: "testcase/added",
          testCase: {
            id: `custom-${Date.now()}`,
            input: "",
            expectedOutput: undefined,
            visible: true,
          },
        })
      }
      onUpdateCase={(id, input, expectedOutput) =>
        dispatch({ type: "testcase/updated", id, input, expectedOutput })
      }
      onRemoveCase={(id) => dispatch({ type: "testcase/removed", id })}
    />
  );

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="playground-shell flex h-full min-h-0 flex-col bg-background">
      {!fullscreen && (
        <WorkspaceHeader
          problem={problem}
          onOpenBrowser={() => setBrowserOpen((v) => !v)}
          onPrev={handlePrev}
          onNext={handleNext}
          onOpenShortcuts={() => setShortcutsOpen(true)}
          canPrev={currentIndex > 0}
          canNext={currentIndex >= 0 && currentIndex < PLAYGROUND_CATALOG.length - 1}
          browserOpen={browserOpen}
        />
      )}

      <div className={cn("relative flex min-h-0 flex-1 px-2 pb-2", fullscreen && "pt-2")}>
        {browserOpen && !fullscreen && (
          <aside
            id="playground-problem-browser"
            className={cn(
              "overflow-hidden rounded-xl border border-border/60 bg-card",
              isMobile
                ? "absolute inset-x-2 bottom-2 top-0 z-20 shadow-xl"
                : "mr-2 w-[320px] flex-shrink-0",
            )}
          >
            <ProblemBrowser
              onSelect={handleSelect}
              statusByProblemId={statusByProblemId}
              activeSlug={problem?.slug ?? null}
            />
          </aside>
        )}

        <main className="flex min-h-0 min-w-0 flex-1 flex-col">
          {!problem ? (
            <div className="lc-card items-center justify-center p-8 text-sm text-muted-foreground">
              {state.problemLoading
                ? "Loading problem…"
                : state.problemError ?? "Pick a problem to start."}
            </div>
          ) : isMobile ? (
            <>
              <div className="min-h-0 flex-1 overflow-hidden">
                {mobileTab === "problem" && problemPane}
                {mobileTab === "code" && editorPane}
                {mobileTab === "results" && resultsPane}
              </div>
              {mobileTab !== "problem" && (
                <div className="mt-2">
                  <ActionBar
                    execution={state.execution}
                    executable={executable}
                    onRun={handleRun}
                    onSubmit={handleSubmit}
                  />
                </div>
              )}
              <MobileTabs active={mobileTab} onChange={setMobileTab} />
            </>
          ) : (
            <ResizablePanelGroup
              direction="horizontal"
              autoSaveId="lc-playground-v3-horizontal"
              className="h-full"
            >
              {!fullscreen && (
                <>
                  <ResizablePanel
                    id="problem"
                    order={1}
                    defaultSize={44}
                    minSize={24}
                    maxSize={65}
                  >
                    {problemPane}
                  </ResizablePanel>

                  <ResizableHandle
                    className="lc-gutter"
                    orientation="vertical"
                    aria-label="Resize problem panel"
                  />
                </>
              )}

              <ResizablePanel
                id="workspace"
                order={2}
                defaultSize={fullscreen ? 100 : 56}
                minSize={30}
              >
                <div className="flex h-full min-h-0 flex-col gap-2">
                  <div className="min-h-0 flex-1">
                    <ResizablePanelGroup
                      direction="vertical"
                      autoSaveId="lc-playground-v3-vertical"
                      className="h-full"
                    >
                      <ResizablePanel id="editor" order={1} defaultSize={60} minSize={25}>
                        {editorPane}
                      </ResizablePanel>

                      <ResizableHandle
                        className="lc-gutter"
                        orientation="horizontal"
                        aria-label="Resize console"
                      />

                      <ResizablePanel
                        ref={consolePanelRef}
                        id="console"
                        order={2}
                        defaultSize={40}
                        minSize={15}
                        collapsible
                        collapsedSize={0}
                        onCollapse={() => setConsoleOpen(false)}
                        onExpand={() => setConsoleOpen(true)}
                      >
                        {/* A collapsed panel is 0px tall but still mounted;
                            `invisible` keeps its controls out of the tab order. */}
                        <div className={cn("h-full", !consoleOpen && "invisible")}>
                          {resultsPane}
                        </div>
                      </ResizablePanel>
                    </ResizablePanelGroup>
                  </div>

                  <ActionBar
                    execution={state.execution}
                    executable={executable}
                    onRun={handleRun}
                    onSubmit={handleSubmit}
                    consoleOpen={consoleOpen}
                    onToggleConsole={toggleConsole}
                  />
                </div>
              </ResizablePanel>
            </ResizablePanelGroup>
          )}
        </main>
      </div>
      <ShortcutsDialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} />
      <EditorSettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        settings={editorSettings}
        onChange={updateEditorSettings}
      />
    </div>
  );
}

export function usePlayground() {
  return useContext(PlaygroundContext);
}

const PlaygroundContext = createContext<null>(null);
