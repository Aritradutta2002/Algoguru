"use client";

import { useMemo, useState } from "react";
import { Search, CheckCircle2, Circle, CircleDot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PLAYGROUND_CATALOG, listCatalogTopics } from "./catalog";
import type { PlaygroundCatalogEntry, ProblemStatus } from "./types";

type SortKey = "default" | "title" | "difficulty";

const DIFFICULTY_ORDER = { Easy: 0, Medium: 1, Hard: 2 } as const;

export interface ProblemBrowserProps {
  onSelect: (slug: string) => void;
  /** problemId → status, from practice_problem_user_state. */
  statusByProblemId?: Record<string, ProblemStatus>;
  activeSlug?: string | null;
}

export function ProblemBrowser({
  onSelect,
  statusByProblemId = {},
  activeSlug,
}: ProblemBrowserProps) {
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState<"All" | "Easy" | "Medium" | "Hard">("All");
  const [topic, setTopic] = useState<string>("All");
  const [sort, setSort] = useState<SortKey>("default");

  const topics = useMemo(() => listCatalogTopics(), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let rows = PLAYGROUND_CATALOG.filter((e) => {
      if (q && !e.title.toLowerCase().includes(q) && !e.slug.includes(q)) return false;
      if (difficulty !== "All" && e.difficulty !== difficulty) return false;
      if (topic !== "All" && !e.topics.includes(topic)) return false;
      return true;
    });

    if (sort === "title") {
      rows = [...rows].sort((a, b) => a.title.localeCompare(b.title));
    } else if (sort === "difficulty") {
      rows = [...rows].sort(
        (a, b) => DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty],
      );
    }
    return rows;
  }, [query, difficulty, topic, sort]);

  const solvedCount = useMemo(
    () =>
      PLAYGROUND_CATALOG.filter(
        (e) => statusByProblemId[e.id] === "solved",
      ).length,
    [statusByProblemId],
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="space-y-3 border-b border-border p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Problems</h2>
          <span className="text-xs text-muted-foreground">
            {solvedCount} / {PLAYGROUND_CATALOG.length} solved
          </span>
        </div>

        <div className="relative">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search problems"
            aria-label="Search problems"
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(["All", "Easy", "Medium", "Hard"] as const).map((d) => (
            <Button
              key={d}
              type="button"
              variant="bare"
              size="bare"
              onClick={() => setDifficulty(d)}
              data-active={difficulty === d}
              className="lc-segment-btn"
            >
              {d}
            </Button>
          ))}
        </div>

        <div className="flex gap-2">
          <Select value={topic} onValueChange={setTopic}>
            <SelectTrigger aria-label="Filter by topic" className="flex-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All topics</SelectItem>
              {topics.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
            <SelectTrigger aria-label="Sort problems">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="default">Default</SelectItem>
              <SelectItem value="title">Title</SelectItem>
              <SelectItem value="difficulty">Difficulty</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">
            No problems match those filters.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((entry) => (
              <ProblemRow
                key={entry.slug}
                entry={entry}
                status={statusByProblemId[entry.id] ?? "unsolved"}
                active={entry.slug === activeSlug}
                onSelect={onSelect}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function ProblemRow({
  entry,
  status,
  active,
  onSelect,
}: {
  entry: PlaygroundCatalogEntry;
  status: ProblemStatus;
  active: boolean;
  onSelect: (slug: string) => void;
}) {
  return (
    <li>
      <Button
        type="button"
        variant="bare"
        size="bare"
        onClick={() => onSelect(entry.slug)}
        aria-current={active ? "true" : undefined}
        className={`flex h-auto w-full items-center justify-start gap-3 rounded-none px-4 py-2.5 text-left font-normal transition-colors hover:bg-accent ${
          active ? "bg-accent" : ""
        }`}
      >
        <span className="flex-shrink-0" aria-hidden="true">
          {status === "solved" ? (
            <CheckCircle2 size={14} className="text-success" />
          ) : status === "attempted" ? (
            <CircleDot size={14} className="text-warning" />
          ) : (
            <Circle size={14} className="text-muted-foreground/50" />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm text-foreground">
            {entry.title}
          </span>
          <span className="block truncate text-[11px] text-muted-foreground">
            {entry.topics.join(" · ")}
          </span>
        </span>
        <span
          className={`lc-difficulty-${entry.difficulty.toLowerCase()} flex-shrink-0`}
        >
          {entry.difficulty}
        </span>
      </Button>
    </li>
  );
}
