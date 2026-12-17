"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { SearchInput } from "@/components/ui/search-input";
import { DifficultyBadge } from "@/components/interview/CoreJavaBadges";
import { cn } from "@/lib/utils";
import {
  topicActionLabel,
  topicActionName,
  type HotQuestion,
  type TopicStat,
} from "./javaHubData";

export interface CurriculumTrackFilter {
  id: string;
  label: string;
  topicIds: ReadonlySet<string>;
}

interface CurriculumSectionProps {
  topics: TopicStat[];
  hotQuestions: HotQuestion[];
  searchPlaceholder?: string;
  hotQuestionsDescription?: string;
  trackFilters?: readonly CurriculumTrackFilter[];
}

function CurriculumTopicItem({ stat }: { stat: TopicStat }) {
  const { difficulty } = stat;
  return (
    <li className="cjh-topic-row">
      <div className="flex items-center justify-between gap-3">
        <span className="cjh-topic-num" aria-hidden="true">
          {String(stat.number).padStart(2, "0")}
        </span>
        <div className="flex items-center gap-2">
          {stat.state === "complete" && (
            <span className="cjh-status cjh-status--done">
              <CheckCircle2 size={13} aria-hidden="true" />
              Complete
            </span>
          )}
          {stat.state === "in-progress" && (
            <span className="cjh-status cjh-status--progress">In progress</span>
          )}
        </div>
      </div>

      <div className="cjh-topic-main">
        <h3 className="cjh-topic-title">{stat.title}</h3>
        <p className="cjh-topic-desc">{stat.description}</p>
        <p className="cjh-topic-meta">
          <span>
            <span className="cjh-num">{stat.total}</span> questions
          </span>
          {stat.mustKnow > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                <span className="cjh-num">{stat.mustKnow}</span> must-know
              </span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span>
            ~<span className="cjh-num">{stat.minutes}</span> min read
          </span>
        </p>
      </div>

      <details className="cjh-topic-details">
        <summary>Question mix</summary>
        <p className="cjh-topic-mix">
          <span className="text-success font-medium">
            <span className="cjh-num">{difficulty.easy}</span> easy
          </span>{" "}
          ·{" "}
          <span className="text-warning font-medium">
            <span className="cjh-num">{difficulty.medium}</span> medium
          </span>{" "}
          ·{" "}
          <span className="text-destructive font-medium">
            <span className="cjh-num">{difficulty.hard}</span> hard
          </span>
          {stat.mustKnow > 0 && (
            <>
              {" "}
              ·{" "}
              <span className="text-primary font-medium">
                <span className="cjh-num">{stat.mustKnow}</span> must-know
              </span>
            </>
          )}
        </p>
      </details>

      <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-border/70 pt-3.5">
        <div className="cjh-topic-progress">
          <Progress
            value={stat.pct}
            className="h-1.5"
            aria-label={`${stat.title}: ${stat.done} of ${stat.total} questions studied`}
          />
          <p className="cjh-topic-count">
            <span className="cjh-num">
              {stat.done} of {stat.total}
            </span>{" "}
            studied
          </p>
        </div>

        <div className="cjh-topic-action">
          <Button asChild variant="outline" className="cjh-btn-secondary">
            <Link href={stat.href} aria-label={topicActionName(stat)}>
              {topicActionLabel(stat)}
              <ArrowRight size={14} />
            </Link>
          </Button>
        </div>
      </div>
    </li>
  );
}

export function CurriculumSection({
  topics,
  hotQuestions,
  searchPlaceholder = "Search topics (e.g. Collections, Threads, OOP)…",
  hotQuestionsDescription = "The questions raised most often across Java rounds, ordered by interview priority.",
  trackFilters,
}: CurriculumSectionProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTrackId, setActiveTrackId] = useState<string>("all");

  const activeTrack = useMemo(
    () => trackFilters?.find((filter) => filter.id === activeTrackId),
    [trackFilters, activeTrackId],
  );

  const query = searchQuery.trim().toLowerCase();
  const filteredTopics = useMemo(() => {
    const byTrack = activeTrack
      ? topics.filter((topic) => activeTrack.topicIds.has(topic.id))
      : topics;
    if (!query) return byTrack;
    return byTrack.filter(
      (topic) =>
        topic.title.toLowerCase().includes(query) ||
        topic.description.toLowerCase().includes(query) ||
        topic.id.toLowerCase().includes(query),
    );
  }, [topics, activeTrack, query]);

  return (
    <>
      <div className="mb-4 space-y-3">
        <SearchInput
          size="lg"
          value={searchQuery}
          onValueChange={setSearchQuery}
          placeholder={searchPlaceholder}
          aria-label="Search topics"
          clearLabel="Clear topic search"
          clearText="Clear"
          resultLabel={
            query
              ? `${filteredTopics.length} ${filteredTopics.length === 1 ? "topic" : "topics"}`
              : undefined
          }
          containerClassName="h-[2.625rem] rounded-xl bg-card"
        />

        {trackFilters && trackFilters.length > 0 && (
          <div className="cjh-filter-pills" role="group" aria-label="Filter topics by track">
            <Button
              type="button"
              variant="bare"
              size="bare"
              aria-pressed={activeTrackId === "all"}
              onClick={() => setActiveTrackId("all")}
              className={cn(
                "cjh-filter-pill",
                activeTrackId === "all" && "cjh-filter-pill--active",
              )}
            >
              All tracks
              <span className="cjh-num opacity-75">{topics.length}</span>
            </Button>
            {trackFilters.map((filter) => {
              const isActive = activeTrackId === filter.id;
              const count = topics.filter((t) => filter.topicIds.has(t.id)).length;
              return (
                <Button
                  key={filter.id}
                  type="button"
                  variant="bare"
                  size="bare"
                  aria-pressed={isActive}
                  onClick={() => setActiveTrackId(filter.id)}
                  className={cn(
                    "cjh-filter-pill",
                    isActive && "cjh-filter-pill--active",
                  )}
                >
                  {filter.label}
                  <span className="cjh-num opacity-75">{count}</span>
                </Button>
              );
            })}
          </div>
        )}
      </div>

      {filteredTopics.length > 0 ? (
        <ol className="cjh-curriculum">
          {filteredTopics.map((stat) => (
            <CurriculumTopicItem key={stat.id} stat={stat} />
          ))}
        </ol>
      ) : (
        <div className="cjh-curriculum-empty">
          <p>
            {query
              ? `No topics match “${searchQuery}”`
              : "No topics in this track filter"}
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setSearchQuery("");
              setActiveTrackId("all");
            }}
            className="cjh-btn-secondary"
          >
            Show all topics
          </Button>
        </div>
      )}

      {hotQuestions.length > 0 && (
        <div className="cjh-hotlist-block">
          <h3 className="cjh-subheading">Most asked in interviews</h3>
          <p className="cjh-subheading-desc">{hotQuestionsDescription}</p>
          <ol className="cjh-hotlist">
            {hotQuestions.map((question, index) => (
              <li key={question.id}>
                <Link href={question.href} className="cjh-hot-row">
                  <span className="cjh-hot-rank" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="cjh-hot-body">
                    <span className="cjh-hot-title">{question.title}</span>
                    <span className="cjh-hot-meta">
                      <span className="cjh-chip">
                        Q
                        <span className="cjh-num">
                          {String(question.number).padStart(3, "0")}
                        </span>
                      </span>
                      <span className="cjh-chip">{question.topicTitle}</span>
                      {question.difficulty && (
                        <DifficultyBadge difficulty={question.difficulty} />
                      )}
                      {question.mustKnow && (
                        <span className="cjh-chip cjh-chip--accent">
                          <Flame size={11} aria-hidden="true" />
                          Must know
                        </span>
                      )}
                    </span>
                  </span>
                  <ArrowRight size={15} className="cjh-hot-arrow" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      )}
    </>
  );
}
