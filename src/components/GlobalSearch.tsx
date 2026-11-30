"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type RefObject,
} from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Braces,
  Clock,
  Code2,
  Compass,
  CornerDownLeft,
  FileText,
  Layers,
  MessageSquareText,
  Route,
  SearchX,
  Sparkles,
  StickyNote,
  Terminal,
  Trophy,
  Wrench,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { AppTooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { SearchMark } from "@/components/brand/SearchMark";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import {
  CATEGORY_LABELS,
  DEFAULT_QUICK_ACCESS,
  MIN_QUERY_LENGTH,
  SEARCH_TABS,
  STATIC_SEARCH_DOCS,
  buildNoteDocs,
  groupByCategory,
  searchDocs,
  type NoteSource,
  type ScoredDoc,
  type SearchCategory,
  type SearchDoc,
  type SearchTab,
} from "@/lib/searchIndex";

/* Brand mark lives in a lightweight module so the header launcher can render
 * it without pulling the search index into the initial bundle. */

/* -------------------------------------------------------------------------- */
/* Recents & Suggestions                                                       */
/* -------------------------------------------------------------------------- */

const RECENTS_KEY = "algoguru:search:recents";
const MAX_RECENTS = 5;
const RESULT_LIMIT = 80;

/* Shared look for cmdk group headings. They stick to the top of the list while
 * their group scrolls past, fading out whatever slides underneath. `overflow-visible`
 * is required: CommandGroup defaults to `overflow-hidden`, which would pin the
 * sticky heading to the (non-scrolling) group instead of the list. */
const GROUP_HEADING_CLASS = cn(
  "overflow-visible p-0 pb-1",
  "[&_[cmdk-group-heading]]:sticky [&_[cmdk-group-heading]]:top-0 [&_[cmdk-group-heading]]:z-10",
  "[&_[cmdk-group-heading]]:bg-gradient-to-b [&_[cmdk-group-heading]]:from-popover [&_[cmdk-group-heading]]:from-70% [&_[cmdk-group-heading]]:to-transparent",
  "[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:pt-2.5",
  "[&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[0.6562rem]",
  "[&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase",
  "[&_[cmdk-group-heading]]:tracking-[0.12em] [&_[cmdk-group-heading]]:text-muted-foreground/70",
);

/* Tactile keycaps for the footer hints. */
const FOOTER_KEY_CLASS =
  "h-5 min-w-5 rounded-md border-border/80 bg-background/60 px-1 shadow-[0_1px_0_hsl(var(--border)),inset_0_1px_0_hsl(var(--foreground)/0.06)]";

const SUGGESTED_QUERIES = ["two sum", "backtracking", "@Transactional"] as const;

interface RecentEntry {
  id: string;
  title: string;
  subtitle: string;
  path: string;
  icon: string;
  category: SearchDoc["category"];
}

const readRecents = (): RecentEntry[] => {
  try {
    const raw = window.localStorage.getItem(RECENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is RecentEntry =>
        !!item && typeof item.id === "string" && typeof item.path === "string",
    );
  } catch {
    return [];
  }
};

const writeRecents = (entries: RecentEntry[]) => {
  try {
    window.localStorage.setItem(RECENTS_KEY, JSON.stringify(entries));
  } catch {
    /* localStorage may be unavailable in private mode — ignore. */
  }
};

/* -------------------------------------------------------------------------- */
/* Category Icons (crisp Lucide vectors instead of fuzzy system emojis)       */
/* -------------------------------------------------------------------------- */

type IconComponent = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

const CATEGORY_ICONS: Record<SearchCategory, IconComponent> = {
  topics: BookOpen,
  problems: Code2,
  interviews: MessageSquareText,
  roadmaps: Route,
  notes: StickyNote,
  templates: Braces,
  tools: Wrench,
};

const QUICK_ACCESS_ICONS: Record<string, IconComponent> = {
  "roadmap:java": Compass,
  "roadmap:dsa": Route,
  "roadmap:system-design": Layers,
  "hub:spring-boot": BookOpen,
  "page:/playground": Terminal,
  "page:/contest": Trophy,
  "page:/notes": FileText,
};

const CATEGORY_SHORT_LABELS: Record<SearchCategory, string> = {
  topics: "Topic",
  problems: "Problem",
  interviews: "Interview",
  roadmaps: "Roadmap",
  notes: "Note",
  templates: "Template",
  tools: "Tool",
};

/* -------------------------------------------------------------------------- */
/* Notes                                                                       */
/* -------------------------------------------------------------------------- */

const useNoteDocs = (userId: string | undefined) => {
  const [docs, setDocs] = useState<SearchDoc[]>([]);

  useEffect(() => {
    if (!userId) {
      setDocs([]);
      return;
    }

    let cancelled = false;

    const load = async () => {
      const [coreJava, practice, systemDesign] = await Promise.all([
        supabase
          .from("core_java_user_state")
          .select("question_id, notes, updated_at")
          .eq("user_id", userId)
          .not("notes", "is", null),
        supabase
          .from("practice_problem_user_state")
          .select("problem_id, notes, updated_at")
          .eq("user_id", userId)
          .not("notes", "is", null),
        supabase
          .from("system_design_user_state")
          .select("question_id, notes, updated_at")
          .eq("user_id", userId)
          .not("notes", "is", null),
      ]);

      if (cancelled) return;

      const rows: Array<{
        source: NoteSource;
        questionId: string;
        notes: string;
        updatedAt?: string | null;
      }> = [];
      (coreJava.data ?? []).forEach((row: any) =>
        rows.push({
          source: "core-java",
          questionId: row.question_id,
          notes: row.notes ?? "",
          updatedAt: row.updated_at,
        }),
      );
      (practice.data ?? []).forEach((row: any) =>
        rows.push({
          source: "practice",
          questionId: row.problem_id,
          notes: row.notes ?? "",
          updatedAt: row.updated_at,
        }),
      );
      (systemDesign.data ?? []).forEach((row: any) =>
        rows.push({
          source: "system-design",
          questionId: row.question_id,
          notes: row.notes ?? "",
          updatedAt: row.updated_at,
        }),
      );

      setDocs(buildNoteDocs(rows));
    };

    load().catch(() => {
      if (!cancelled) setDocs([]);
    });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  return docs;
};

/* -------------------------------------------------------------------------- */
/* Small presentational bits                                                   */
/* -------------------------------------------------------------------------- */

const DIFFICULTY_STYLES: Record<string, { badge: string; dot: string }> = {
  Easy: {
    badge: "text-[hsl(var(--success))] border-[hsl(var(--success))]/25 bg-[hsl(var(--success))]/10",
    dot: "bg-[hsl(var(--success))]",
  },
  Medium: {
    badge: "text-[hsl(var(--warning))] border-[hsl(var(--warning))]/25 bg-[hsl(var(--warning))]/10",
    dot: "bg-[hsl(var(--warning))]",
  },
  Hard: {
    badge: "text-destructive border-destructive/25 bg-destructive/10",
    dot: "bg-destructive",
  },
  Expert: {
    badge: "text-[hsl(var(--info))] border-[hsl(var(--info))]/25 bg-[hsl(var(--info))]/10",
    dot: "bg-[hsl(var(--info))]",
  },
};

/** Highlights every whitespace-separated term of the query inside `text`. */
const Highlight = ({ text, query }: { text: string; query: string }) => {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return <>{text}</>;

  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  // Split on the term pattern, then match parts against a non-global copy:
  // a /g regex carries `lastIndex` between `.test()` calls and mis-highlights.
  const splitter = new RegExp(`(${escaped.join("|")})`, "gi");
  const tester = new RegExp(`^(?:${escaped.join("|")})$`, "i");
  const parts = text.split(splitter);

  return (
    <>
      {parts.map((part, index) =>
        tester.test(part) ? (
          <mark
            key={`${part}-${index}`}
            className="rounded-[4px] bg-primary/20 px-px font-semibold text-foreground [box-decoration-break:clone] shadow-[0_0_0_1px_hsl(var(--primary)/0.18)]"
          >
            {part}
          </mark>
        ) : (
          <span key={`${part}-${index}`}>{part}</span>
        ),
      )}
    </>
  );
};

/* -------------------------------------------------------------------------- */
/* Command Row (shared by Search Results, Recents, and Quick Access)           */
/* -------------------------------------------------------------------------- */

/*
 * Selection styling below matches the `data-[selected='true']:` quoting used by
 * `CommandItem` in `ui/command.tsx` exactly. tailwind-merge only collapses
 * classes whose variant keys are byte-identical, so the quotes must match or
 * both classes survive and the winner becomes a CSS-order coin flip.
 *
 * The row highlights with a faint primary wash plus an inset ring rather than a
 * solid fill — a full-bleed fill drowns out the title, the subtitle and the
 * difficulty badge, and `--accent` here is a saturated amber brand colour.
 */
const ResultRow = ({
  doc,
  query,
  onSelect,
  variant = "result",
  enterIndex,
}: {
  doc: SearchDoc | ScoredDoc;
  query: string;
  onSelect: () => void;
  variant?: "result" | "recent" | "quick";
  /** When set, the row fades up with a short stagger (idle lists only). */
  enterIndex?: number;
}) => {
  const Icon =
    variant === "recent"
      ? Clock
      : QUICK_ACCESS_ICONS[doc.id] ?? CATEGORY_ICONS[doc.category] ?? BookOpen;

  const normalizedDiff = doc.difficulty
    ? DIFFICULTY_STYLES[doc.difficulty] ??
      DIFFICULTY_STYLES[
        doc.difficulty.charAt(0).toUpperCase() + doc.difficulty.slice(1).toLowerCase()
      ]
    : undefined;

  return (
    <CommandItem
      value={`${variant} ${doc.category} ${doc.id} ${doc.title} ${doc.subtitle}`}
      onSelect={onSelect}
      style={
        enterIndex === undefined
          ? undefined
          : { animationDelay: `${Math.min(enterIndex, 9) * 28}ms` }
      }
      className={cn(
        "group relative cursor-pointer gap-3.5 rounded-xl px-3 py-2 transition-[background-color,box-shadow] duration-150",
        "data-[selected='true']:bg-primary/[0.08] data-[selected='true']:shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.22),0_10px_24px_-14px_hsl(var(--primary)/0.55)] data-[selected='true']:hover:bg-primary/[0.12]",
        enterIndex !== undefined &&
          "animate-in fade-in-0 slide-in-from-bottom-1 fill-mode-backwards duration-300 motion-reduce:animate-none",
      )}
    >
      {/* Active-row rail */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-0.5 top-1/2 h-5 w-[3px] -translate-y-1/2 scale-y-50 rounded-full bg-primary opacity-0 transition-all duration-200 group-data-[selected='true']:scale-y-100 group-data-[selected='true']:opacity-100"
      />

      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] border border-border/70 bg-gradient-to-b from-muted/80 to-muted/30 text-muted-foreground shadow-[inset_0_1px_0_hsl(var(--foreground)/0.06)] transition-all duration-200 group-data-[selected='true']:border-primary/40 group-data-[selected='true']:from-primary/25 group-data-[selected='true']:to-primary/10 group-data-[selected='true']:text-primary group-data-[selected='true']:shadow-[inset_0_1px_0_hsl(var(--foreground)/0.1),0_0_18px_-4px_hsl(var(--primary)/0.55)]">
        <Icon className="size-[17px]" aria-hidden={true} />
      </span>

      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="truncate text-[0.9375rem] font-medium leading-[1.25] tracking-[-0.011em] text-foreground">
          {query ? <Highlight text={doc.title} query={query} /> : doc.title}
        </span>
        {doc.subtitle && (
          <span className="truncate text-[0.78rem] leading-[1.25] text-muted-foreground/80 transition-colors group-data-[selected='true']:text-muted-foreground">
            {query ? <Highlight text={doc.subtitle} query={query} /> : doc.subtitle}
          </span>
        )}
      </span>

      {doc.companies && doc.companies.length > 0 && (
        <div className="hidden shrink-0 items-center gap-1 sm:flex">
          {doc.companies.slice(0, 2).map((comp) => (
            <Badge
              key={comp}
              variant="outline"
              className="rounded-md border-border/70 bg-muted/45 px-1.5 py-0 text-[0.625rem] font-normal capitalize text-muted-foreground/85"
            >
              {comp}
            </Badge>
          ))}
          {doc.companies.length > 2 && (
            <span className="font-mono text-[0.625rem] tabular-nums text-muted-foreground/60">
              +{doc.companies.length - 2}
            </span>
          )}
        </div>
      )}

      {doc.difficulty && (
        <Badge
          variant="outline"
          className={cn(
            "shrink-0 gap-1.5 rounded-md px-1.5 py-0.5 text-[0.625rem] font-semibold capitalize leading-none",
            normalizedDiff?.badge ?? "border-border bg-muted text-muted-foreground",
          )}
        >
          {normalizedDiff && (
            <span className={cn("h-1.5 w-1.5 rounded-full", normalizedDiff.dot)} aria-hidden="true" />
          )}
          {doc.difficulty}
        </Badge>
      )}

      {variant !== "result" && (
        <span className="hidden shrink-0 rounded-full border border-border/60 bg-muted/40 px-2 py-0.5 font-mono text-[0.625rem] font-medium leading-4 text-muted-foreground/75 transition-colors group-data-[selected='true']:border-primary/30 group-data-[selected='true']:bg-primary/10 group-data-[selected='true']:text-primary sm:inline-flex">
          {CATEGORY_SHORT_LABELS[doc.category]}
        </span>
      )}

      <span
        aria-hidden="true"
        className="flex h-6 w-6 shrink-0 translate-x-1 items-center justify-center rounded-md border border-transparent text-muted-foreground/0 opacity-0 transition-all duration-200 group-data-[selected='true']:translate-x-0 group-data-[selected='true']:border-primary/30 group-data-[selected='true']:bg-primary/[0.12] group-data-[selected='true']:text-primary group-data-[selected='true']:opacity-100"
      >
        <CornerDownLeft className="size-3.5" />
      </span>
    </CommandItem>
  );
};

/* -------------------------------------------------------------------------- */
/* Palette                                                                     */
/* -------------------------------------------------------------------------- */

export interface GlobalSearchProps {
  initialOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  showTrigger?: boolean;
  returnFocusRef?: RefObject<HTMLElement | null>;
}

export function GlobalSearch({
  initialOpen = false,
  open: controlledOpen,
  onOpenChange,
  showTrigger = true,
  returnFocusRef,
}: GlobalSearchProps = {}) {
  const [internalOpen, setInternalOpen] = useState(initialOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  const setOpen = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      const nextValue = typeof next === "function" ? next(open) : next;
      if (!isControlled) {
        setInternalOpen(nextValue);
      }
      onOpenChange?.(nextValue);
    },
    [isControlled, open, onOpenChange],
  );

  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<SearchTab>("all");
  const [recents, setRecents] = useState<RecentEntry[]>([]);
  // Notes live in Supabase, so don't pay for those three queries until the
  // user has actually opened the palette at least once this session.
  const [notesEnabled, setNotesEnabled] = useState(false);
  // cmdk only re-focuses its input when its `value` state changes, never on
  // mount — so without this the palette opens unfocused and typing does nothing.
  const inputRef = useRef<HTMLInputElement>(null);
  const capturedFocusRef = useRef<HTMLElement | null>(null);
  // Soft fades on the list edges show up only when there is more to scroll.
  const [listEl, setListEl] = useState<HTMLDivElement | null>(null);
  const [edges, setEdges] = useState({ top: false, bottom: false });
  const router = useRouter();
  const { user } = useAuth();
  const noteDocs = useNoteDocs(notesEnabled ? user?.id : undefined);

  const trimmed = query.trim();
  const showEmptyState = trimmed.length < MIN_QUERY_LENGTH;

  const allDocs = useMemo(
    () => (noteDocs.length ? [...STATIC_SEARCH_DOCS, ...noteDocs] : STATIC_SEARCH_DOCS),
    [noteDocs],
  );

  const results = useMemo(() => {
    if (showEmptyState) return [];
    return searchDocs(trimmed, allDocs, { tab, limit: RESULT_LIMIT });
  }, [trimmed, allDocs, tab, showEmptyState]);

  const groups = useMemo(() => groupByCategory(results), [results]);

  const recentDocs = useMemo<SearchDoc[]>(
    () => recents.map((entry) => ({ ...entry, haystack: "" })),
    [recents],
  );

  // Always keep Quick Access rich and scannable underneath Recents (deduplicated).
  const remainingQuickAccess = useMemo<SearchDoc[]>(() => {
    if (recents.length === 0) return DEFAULT_QUICK_ACCESS;
    const recentIds = new Set(recents.map((entry) => entry.id));
    return DEFAULT_QUICK_ACCESS.filter((doc) => !recentIds.has(doc.id));
  }, [recents]);

  const remember = useCallback((doc: SearchDoc) => {
    setRecents((previous) => {
      const entry: RecentEntry = {
        id: doc.id,
        title: doc.title,
        subtitle: doc.subtitle,
        path: doc.path,
        icon: doc.icon,
        category: doc.category,
      };
      const next = [entry, ...previous.filter((item) => item.id !== entry.id)].slice(
        0,
        MAX_RECENTS,
      );
      writeRecents(next);
      return next;
    });
  }, []);

  const go = useCallback(
    (doc: SearchDoc) => {
      remember(doc);
      setOpen(false);
      setQuery("");
      setTab("all");
      router.push(doc.path);
    },
    [router, remember, setOpen],
  );

  const applySuggestion = useCallback((term: string) => {
    setQuery(term);
    inputRef.current?.focus();
  }, []);

  const measureEdges = useCallback(() => {
    if (!listEl) return;
    const top = listEl.scrollTop > 4;
    const bottom = listEl.scrollTop + listEl.clientHeight < listEl.scrollHeight - 4;
    setEdges((previous) =>
      previous.top === top && previous.bottom === bottom ? previous : { top, bottom },
    );
  }, [listEl]);

  useEffect(() => {
    measureEdges();
    if (!listEl || typeof ResizeObserver === "undefined") return;
    // cmdk wraps the rows in a sizer element whose height tracks the content,
    // so observing it catches result changes as well as window resizes.
    const observer = new ResizeObserver(measureEdges);
    observer.observe(listEl);
    if (listEl.firstElementChild) observer.observe(listEl.firstElementChild);
    return () => observer.disconnect();
  }, [listEl, measureEdges]);

  useEffect(() => {
    if (open) {
      setNotesEnabled(true);
      setRecents(readRecents());
      // Focus after the palette has painted, otherwise cmdk's own mount
      // effects run last and clobber the caret position.
      const frame = requestAnimationFrame(() => inputRef.current?.focus());
      return () => cancelAnimationFrame(frame);
    }
    setQuery("");
    setTab("all");
  }, [open]);

  useEffect(() => {
    if (!showTrigger) return;

    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((previous) => !previous);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [setOpen, showTrigger]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {showTrigger && (
        <AppTooltip content="Search AlgoGuru (Ctrl+K)">
          <DialogTrigger asChild>
            <Button
              variant="bare"
              size="bare"
              type="button"
              aria-label="Search AlgoGuru"
              data-search-trigger="true"
              className="group relative flex h-9 w-44 items-center gap-2 overflow-hidden rounded-lg border border-border/85 bg-card/85 pl-2 pr-2 text-left shadow-soft transition-all duration-150 hover:border-foreground/20 hover:bg-card active:scale-[0.99] sm:w-56 md:w-64 lg:w-72"
            >
              <SearchMark
                size={20}
                className="!size-[20px] transition-transform duration-300 group-hover:scale-105"
              />
              <span className="hidden min-w-0 flex-1 truncate text-[0.8125rem] text-muted-foreground/80 transition-colors group-hover:text-foreground sm:inline">
                Search topics, problems…
              </span>
              <KbdGroup className="hidden shrink-0 gap-0.5 md:inline-flex">
                <Kbd className="h-5 min-w-5 px-1 text-[0.625rem]">⌘</Kbd>
                <Kbd className="h-5 min-w-5 px-1 text-[0.625rem]">K</Kbd>
              </KbdGroup>
            </Button>
          </DialogTrigger>
        </AppTooltip>
      )}

      <DialogContent
        showClose={false}
        overlayClassName="z-[9999] bg-black/55 backdrop-blur-[6px]"
        aria-modal="true"
        onOpenAutoFocus={() => {
          capturedFocusRef.current =
            returnFocusRef?.current ??
            (document.activeElement instanceof HTMLElement ? document.activeElement : null);
        }}
        onCloseAutoFocus={(event) => {
          const returnTarget = capturedFocusRef.current;
          if (returnTarget) {
            event.preventDefault();
            returnTarget.focus();
          }
          capturedFocusRef.current = null;
        }}
        className="top-[9vh] z-[9999] flex max-h-[min(660px,84vh)] max-w-[680px] translate-y-0 flex-col gap-0 overflow-hidden rounded-[22px] border border-border/70 bg-popover p-0 shadow-[0_44px_120px_-28px_rgba(0,0,0,0.7),0_18px_44px_-20px_rgba(0,0,0,0.5),0_0_0_1px_hsl(var(--foreground)/0.04),0_0_90px_-34px_hsl(var(--primary)/0.4),inset_0_1px_0_hsl(var(--foreground)/0.08)] duration-300 data-[state=closed]:!slide-out-to-top-[2vh] data-[state=open]:!slide-in-from-top-[2vh] data-[state=closed]:duration-150 sm:p-0"
      >
        <DialogTitle className="sr-only">Search AlgoGuru</DialogTitle>
        <DialogDescription className="sr-only">
          Search topics, problems, and notes across AlgoGuru.
        </DialogDescription>

        {/* Atmosphere: a soft aurora and a hairline highlight along the top edge. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-[radial-gradient(70%_100%_at_50%_0%,hsl(var(--primary)/0.15),transparent_72%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent"
        />

        <Command
          label="Search AlgoGuru"
          shouldFilter={false}
          loop
          className="relative flex h-auto min-h-0 flex-1 flex-col overflow-hidden bg-transparent"
        >
          {/* Search field ------------------------------------------------ */}
          <div className="shrink-0 px-3.5 pb-3 pt-3.5">
            <div className="group/field flex items-center gap-3 rounded-2xl border border-border/70 bg-background/40 py-2.5 pl-3 pr-2.5 shadow-[inset_0_1px_0_hsl(var(--foreground)/0.05),0_1px_2px_rgba(0,0,0,0.12)] transition-[border-color,background-color,box-shadow] duration-200 focus-within:border-primary/55 focus-within:bg-background/60 focus-within:shadow-[inset_0_1px_0_hsl(var(--foreground)/0.06),0_0_0_4px_hsl(var(--primary)/0.12),0_12px_32px_-16px_hsl(var(--primary)/0.55)]">
              <span className="relative flex shrink-0 items-center justify-center">
                <span
                  aria-hidden="true"
                  className="absolute inset-0 scale-125 rounded-xl bg-primary/30 opacity-0 blur-md transition-opacity duration-300 group-focus-within/field:opacity-70"
                />
                <SearchMark size={30} className="relative" />
              </span>

              <CommandInput
                ref={inputRef}
                icon={null}
                value={query}
                onValueChange={setQuery}
                placeholder="Search anything on AlgoGuru..."
                wrapperClassName="h-auto min-w-0 flex-1 border-b-0 p-0"
                className="h-auto bg-transparent py-0 text-[1.0625rem] font-normal tracking-[-0.016em] caret-primary placeholder:font-normal placeholder:tracking-normal placeholder:text-muted-foreground/60"
              />

              {trimmed && !showEmptyState && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="shrink-0 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 font-mono text-[0.6562rem] font-semibold tabular-nums text-primary"
                >
                  {results.length >= RESULT_LIMIT ? `${RESULT_LIMIT}+` : results.length}
                  <span className="ml-1 hidden font-sans font-medium text-primary/70 sm:inline">
                    {results.length === 1 ? "result" : "results"}
                  </span>
                </motion.span>
              )}

              {trimmed && (
                <Button
                  variant="bare"
                  size="bare"
                  type="button"
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear query"
                  className="flex h-6 w-6 shrink-0 touch-manipulation items-center justify-center rounded-full border border-border/70 bg-muted/60 text-muted-foreground transition-all hover:border-primary/35 hover:bg-primary/10 hover:text-primary active:scale-90"
                >
                  <X size={12} className="!size-[12px]" />
                </Button>
              )}

              <span className="h-5 w-px shrink-0 bg-gradient-to-b from-transparent via-border to-transparent" aria-hidden="true" />

              <Button
                variant="bare"
                size="bare"
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close search"
                className="flex h-8 w-8 shrink-0 touch-manipulation items-center justify-center rounded-xl text-muted-foreground/80 transition-all hover:bg-muted hover:text-foreground active:scale-90"
              >
                <X size={15} className="!size-[15px]" />
              </Button>
            </div>
          </div>

          {/* Filter tabs ------------------------------------------------- */}
          <div className="relative shrink-0 px-3.5 pb-3">
            <div className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {SEARCH_TABS.map((entry) => {
                const active = entry.id === tab;
                return (
                  <Button
                    variant="bare"
                    size="bare"
                    key={entry.id}
                    onClick={() => setTab(entry.id)}
                    aria-pressed={active}
                    className={cn(
                      "relative shrink-0 rounded-full px-3 py-1 text-[0.78rem] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                      active
                        ? "text-primary"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="global-search-tab"
                        className="absolute inset-0 rounded-full bg-primary/[0.12] shadow-[0_0_18px_-6px_hsl(var(--primary)/0.6)] ring-1 ring-inset ring-primary/35"
                        transition={{ type: "spring", stiffness: 450, damping: 35 }}
                      />
                    )}
                    <span className="relative">{entry.label}</span>
                  </Button>
                );
              })}
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-border to-transparent"
            />
          </div>

          {/* Results ----------------------------------------------------- */}
          <div className="relative flex min-h-0 flex-1 flex-col">
            <CommandList
              ref={setListEl}
              onScroll={measureEdges}
              className="max-h-none min-h-0 flex-1 overflow-y-auto overscroll-contain px-2.5 py-2 [scrollbar-color:hsl(var(--border))_transparent] [scrollbar-width:thin]"
            >
              {showEmptyState ? (
                <div className="space-y-1">
                  {recentDocs.length > 0 && (
                    <>
                      <div className="flex items-center justify-between px-3 pb-1 pt-1.5">
                        <span className="font-mono text-[0.6562rem] font-medium uppercase tracking-[0.12em] text-muted-foreground/70">
                          Recent Searches
                        </span>
                        <Button
                          variant="bare"
                          size="bare"
                          type="button"
                          onClick={() => {
                            writeRecents([]);
                            setRecents([]);
                          }}
                          className="cursor-pointer rounded-md px-2 py-0.5 text-[0.6875rem] font-medium text-muted-foreground/75 transition-colors hover:bg-muted/60 hover:text-primary"
                        >
                          Clear recent
                        </Button>
                      </div>
                      <CommandGroup className="p-0 pb-1">
                        {recentDocs.map((doc, index) => (
                          <ResultRow
                            key={`recent:${doc.id}`}
                            doc={doc}
                            query=""
                            variant="recent"
                            enterIndex={index}
                            onSelect={() => go(doc)}
                          />
                        ))}
                      </CommandGroup>
                      {remainingQuickAccess.length > 0 && (
                        <CommandSeparator className="mx-3 my-1.5 bg-gradient-to-r from-transparent via-border to-transparent" />
                      )}
                    </>
                  )}

                  {remainingQuickAccess.length > 0 && (
                    <CommandGroup heading="Quick Access" className={GROUP_HEADING_CLASS}>
                      {remainingQuickAccess.map((doc, index) => (
                        <ResultRow
                          key={doc.id}
                          doc={doc}
                          query=""
                          variant="quick"
                          enterIndex={recentDocs.length + index}
                          onSelect={() => go(doc)}
                        />
                      ))}
                    </CommandGroup>
                  )}

                  {/* Compact inline search tip bar instead of a dead empty void */}
                  <div className="mx-0.5 mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-2xl border border-dashed border-border/70 bg-muted/20 px-3.5 py-3">
                    <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                        <Sparkles className="size-3" aria-hidden="true" />
                      </span>
                      <span>Type at least {MIN_QUERY_LENGTH} characters to begin search</span>
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {SUGGESTED_QUERIES.map((term) => (
                        <Button
                          key={term}
                          variant="bare"
                          size="bare"
                          type="button"
                          onClick={() => applySuggestion(term)}
                          className="rounded-full border border-border/70 bg-background/50 px-2.5 py-0.5 font-mono text-[0.6875rem] font-normal text-muted-foreground transition-all hover:-translate-y-px hover:border-primary/40 hover:bg-primary/10 hover:text-primary active:translate-y-0"
                        >
                          {term}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <CommandEmpty>
                    <div className="flex flex-col items-center gap-4 px-6 py-12 text-center animate-in fade-in-0 zoom-in-95 duration-300 motion-reduce:animate-none">
                      <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-border/70 bg-gradient-to-b from-muted/80 to-muted/30 text-muted-foreground shadow-[inset_0_1px_0_hsl(var(--foreground)/0.06),0_14px_30px_-16px_hsl(var(--primary)/0.5)]">
                        <span
                          aria-hidden="true"
                          className="absolute -inset-3 rounded-[26px] border border-dashed border-border/60"
                        />
                        <SearchX className="size-6" aria-hidden="true" />
                      </div>
                      <div>
                        <div className="text-[0.9375rem] font-medium tracking-[-0.011em] text-foreground">
                          No results for “{trimmed}”
                        </div>
                        <div className="mt-1.5 text-[0.8125rem] text-muted-foreground">
                          Try another keyword or switch category filters
                        </div>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center justify-center gap-1.5">
                        {SUGGESTED_QUERIES.map((term) => (
                          <Button
                            key={term}
                            variant="bare"
                            size="bare"
                            type="button"
                            onClick={() => applySuggestion(term)}
                            className="rounded-full border border-border/70 bg-muted/45 px-3 py-1 font-mono text-xs font-normal text-muted-foreground transition-all hover:-translate-y-px hover:border-primary/40 hover:bg-primary/10 hover:text-primary active:translate-y-0"
                          >
                            {term}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </CommandEmpty>

                  {groups.map((group, index) => (
                    <Fragment key={group.category}>
                      {index > 0 && (
                        <CommandSeparator className="mx-3 my-1.5 bg-gradient-to-r from-transparent via-border to-transparent" />
                      )}
                      <CommandGroup
                        heading={CATEGORY_LABELS[group.category]}
                        className={GROUP_HEADING_CLASS}
                      >
                        {group.docs.map((doc) => (
                          <ResultRow
                            key={doc.id}
                            doc={doc}
                            query={trimmed}
                            onSelect={() => go(doc)}
                          />
                        ))}
                      </CommandGroup>
                    </Fragment>
                  ))}
                </>
              )}
            </CommandList>

            {/* Scroll-edge fades, shown only while there is more to reveal. */}
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-x-0 top-0 z-20 h-5 bg-gradient-to-b from-popover to-transparent transition-opacity duration-200",
                edges.top ? "opacity-100" : "opacity-0",
              )}
            />
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-x-0 bottom-0 z-20 h-8 bg-gradient-to-t from-popover to-transparent transition-opacity duration-200",
                edges.bottom ? "opacity-100" : "opacity-0",
              )}
            />
          </div>

          {/* Footer ------------------------------------------------------ */}
          <div className="flex shrink-0 items-center gap-4 border-t border-border/60 bg-gradient-to-b from-muted/20 to-muted/45 px-4 py-2.5 text-[0.6875rem] font-medium text-muted-foreground/80">
            <span className="inline-flex items-center gap-1.5">
              <KbdGroup className="gap-0.5">
                <Kbd className={FOOTER_KEY_CLASS}>
                  <ArrowUp className="size-2.5" aria-hidden="true" />
                </Kbd>
                <Kbd className={FOOTER_KEY_CLASS}>
                  <ArrowDown className="size-2.5" aria-hidden="true" />
                </Kbd>
              </KbdGroup>
              <span>Navigate</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Kbd className={FOOTER_KEY_CLASS}>
                <CornerDownLeft className="size-2.5" aria-hidden="true" />
              </Kbd>
              <span>Open</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Kbd className={cn(FOOTER_KEY_CLASS, "px-1.5 text-[0.625rem]")}>Esc</Kbd>
              <span>Close</span>
            </span>
            <span className="ml-auto hidden items-center gap-2 font-mono text-[0.6875rem] tabular-nums text-muted-foreground/70 sm:inline-flex">
              <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/60 [animation-duration:2.6s] motion-reduce:animate-none" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
              </span>
              {allDocs.length.toLocaleString()} items indexed
            </span>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
