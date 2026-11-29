"use client";

import type { ComponentType } from "react";
import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Flame,
  Layers,
  Sparkles,
  Target,
  Timer,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  CppDifficultyBadge,
  CppPriorityBadge,
} from "@/components/interview/CppBadges";
import type { InterviewQuestion, InterviewTopic } from "@/data/coreJavaInterviewData";
import type { Difficulty, InterviewPriority } from "@/data/cppInterviewMetadata";
import "@/styles/core-java-interview.css";

const fadeUp = { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 } };
const stagger = { animate: { transition: { staggerChildren: 0.06 } } };

const MotionButton = motion.create(Button);

export interface LanguageHubQuestionEntry {
  question: InterviewQuestion;
  topic: InterviewTopic;
  index: number;
  meta: {
    difficulty?: Difficulty;
    priority?: InterviewPriority;
  };
}

export interface LanguageLearningPath {
  id: string;
  title: string;
  subtitle: string;
  icon: ComponentType<{ size?: number }>;
  route: string;
}

export interface LanguageInterviewHubConfig {
  languageSlug: "cpp" | "python";
  languageLabel: string;
  badgeText: string;
  BadgeIcon: ComponentType<{ size?: number }>;
  heroHeadlinePrefix: string;
  heroDescription: string;
  versionStatLabel: string;
  versionStatValue: string;
  learningPaths: LanguageLearningPath[];
  qaPathId: string;
  topics: InterviewTopic[];
  allQuestions: LanguageHubQuestionEntry[];
  topicCount: number;
  doneMap: Record<string, boolean>;
  bookmarkedIds: string[];
  getDetailPath: (question: InterviewQuestion) => string;
}

export function LanguageInterviewHub({
  languageSlug,
  languageLabel,
  badgeText,
  BadgeIcon,
  heroHeadlinePrefix,
  heroDescription,
  versionStatLabel,
  versionStatValue,
  learningPaths,
  qaPathId,
  topics,
  allQuestions,
  topicCount,
  doneMap,
  bookmarkedIds,
  getDetailPath,
}: LanguageInterviewHubConfig) {
  const router = useRouter();
  const questionsRoute = `/interview/${languageSlug}/language-questions`;
  const totalQuestions = allQuestions.length;
  const doneCount = allQuestions.filter((q) => doneMap[q.question.id]).length;
  const progressPct =
    totalQuestions > 0 ? Math.round((doneCount / totalQuestions) * 100) : 0;
  const easyCount = allQuestions.filter((q) => q.meta.difficulty === "easy").length;
  const mediumCount = allQuestions.filter((q) => q.meta.difficulty === "medium").length;
  const hardCount = allQuestions.filter((q) => q.meta.difficulty === "hard").length;
  const bookmarkedCount = bookmarkedIds.length;

  const mostAsked = useMemo(
    () =>
      allQuestions
        .filter((q) => q.meta.priority === "very-high")
        .sort((a, b) => a.index - b.index)
        .slice(0, 6),
    [allQuestions],
  );

  const continueQuestion = useMemo(
    () =>
      allQuestions.find(
        (q) => q.meta.priority === "very-high" && !doneMap[q.question.id],
      ),
    [allQuestions, doneMap],
  );

  const topicStats = useMemo(
    () =>
      topics.map((topic, i) => {
        const done = topic.questions.filter((q) => doneMap[q.id]).length;
        return {
          topic,
          number: i + 1,
          done,
          total: topic.questions.length,
          pct:
            topic.questions.length > 0
              ? Math.round((done / topic.questions.length) * 100)
              : 0,
        };
      }),
    [topics, doneMap],
  );

  const totalWords = useMemo(
    () =>
      allQuestions.reduce(
        (sum, q) => sum + (q.question.answer?.split(/\s+/).length ?? 0),
        0,
      ),
    [allQuestions],
  );
  const fullReadMinutes = Math.max(5, Math.round(totalWords / 200));

  const quickRevisionMinutes = useMemo(() => {
    const words = allQuestions
      .filter(
        (q) => q.meta.priority === "very-high" || q.meta.priority === "high",
      )
      .reduce(
        (sum, q) => sum + (q.question.explanation?.split(/\s+/).length ?? 0),
        0,
      );
    return Math.max(10, Math.round(words / 250));
  }, [allQuestions]);

  const resolvedPaths = learningPaths.map((p) =>
    p.id === qaPathId
      ? { ...p, subtitle: `${totalQuestions} interview questions with answers` }
      : p,
  );

  const continueHref = continueQuestion
    ? getDetailPath(continueQuestion.question)
    : questionsRoute;

  return (
    <div className="cjh-page min-h-screen text-foreground selection:bg-primary/20">
      <div className="w-full max-w-[1800px] mx-auto px-4 md:px-10 lg:px-16 py-8 md:py-12">
        <motion.nav
          {...fadeUp}
          transition={{ duration: 0.4 }}
          aria-label="Breadcrumb"
          className="cjh-breadcrumb text-[0.6875rem] text-muted-foreground mb-8 font-mono"
        >
          <Link href="/" className="hover:text-primary transition-colors">
            Home
          </Link>
          <span aria-hidden="true" className="opacity-40">
            /
          </span>
          <Link href="/interview" className="hover:text-primary transition-colors">
            Interview
          </Link>
          <span aria-hidden="true" className="opacity-40">
            /
          </span>
          <span className="text-foreground font-semibold">{languageLabel}</span>
        </motion.nav>

        <motion.header
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="cjh-hero p-6 md:p-10 lg:p-12 mb-10"
        >
          <div className="relative z-10 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <div className="cjh-hero-badge mb-5">
                <BadgeIcon size={13} /> {badgeText}
              </div>
              <h1 className="cjh-hero-title text-3xl md:text-[2.75rem] lg:text-5xl 2xl:text-[3.5rem] font-semibold leading-[1.1] mb-4">
                {heroHeadlinePrefix} <span>Crack the interview.</span>
              </h1>
              <p className="text-[0.9375rem] md:text-base text-muted-foreground leading-relaxed mb-7 max-w-xl">
                {heroDescription}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  onClick={() => router.push(continueHref)}
                  className="cjh-btn-primary"
                >
                  {progressPct > 0 ? "Continue Learning" : "Start Learning"}{" "}
                  <ArrowRight size={15} />
                </Button>
                <Button asChild variant="outline" className="cjh-btn-secondary">
                  <Link href={questionsRoute}>Explore Questions</Link>
                </Button>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-3">
              {[
                { label: "Questions", value: `${totalQuestions}+` },
                { label: "Topics", value: String(topicCount) },
                {
                  label: "Difficulty Mix",
                  value: null,
                  custom: (
                    <span className="text-xs font-semibold leading-relaxed">
                      <span className="text-success">{easyCount}E</span>
                      {" · "}
                      <span className="text-warning">{mediumCount}M</span>
                      {" · "}
                      <span className="text-destructive">{hardCount}H</span>
                    </span>
                  ),
                },
                { label: versionStatLabel, value: versionStatValue },
              ].map((stat) => (
                <Card key={stat.label} className="cjh-stat-card shadow-none">
                  <dt className="text-xs font-medium text-muted-foreground mb-1">
                    {stat.label}
                  </dt>
                  <dd className="text-2xl font-semibold text-foreground tabular-nums">
                    {stat.custom ?? stat.value}
                  </dd>
                </Card>
              ))}
            </dl>
          </div>
        </motion.header>

        {progressPct > 0 ? (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="cjh-progress-card p-5 md:p-6 mb-12"
            aria-label={`Your ${languageLabel} interview progress`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="cjh-section-icon">
                  <TrendingUp size={16} />
                </div>
                <div>
                  <h2 className="text-sm font-semibold tracking-tight">Your Progress</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {doneCount} of {totalQuestions} questions completed
                    {bookmarkedCount > 0 && ` · ${bookmarkedCount} bookmarked`}
                  </p>
                </div>
              </div>
              <span className="text-2xl font-semibold tracking-[-0.02em] text-primary">
                {progressPct}%
              </span>
            </div>
            <div
              className="cjh-progress-track"
              role="progressbar"
              aria-label="Overall progress"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="cjh-progress-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            {continueQuestion && (
              <Button
                type="button"
                onClick={() => router.push(getDetailPath(continueQuestion.question))}
                className="mt-4 cjh-btn-primary text-xs py-2 px-4 min-h-0 h-auto"
              >
                Pick up where you left off <ArrowRight size={13} />
              </Button>
            )}
          </motion.section>
        ) : (
          <MotionButton variant="bare" size="bare"
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            onClick={() => router.push(continueHref)}
            className="cjh-progress-card w-full px-5 py-4 mb-12 flex items-center justify-between gap-4 group text-left"
            aria-label={`Start your ${languageLabel} interview progress`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="cjh-section-icon shrink-0">
                <TrendingUp size={16} />
              </div>
              <p className="text-sm font-semibold truncate">
                Track your progress across {totalQuestions} questions
                <span className="hidden md:inline text-muted-foreground font-normal">
                  {" "}
                  — answer your first question to begin
                </span>
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary whitespace-nowrap shrink-0">
              Get started{" "}
              <ArrowRight
                size={13}
                className="group-hover:translate-x-0.5 transition-transform"
              />
            </span>
          </MotionButton>
        )}

        <motion.section
          className="mb-14"
          aria-labelledby="learning-paths-heading"
          variants={stagger}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, margin: "-40px" }}
        >
          <div className="cjh-section-header">
            <h2 id="learning-paths-heading" className="cjh-section-title">
              <span className="cjh-section-icon">
                <Layers size={16} />
              </span>{" "}
              Learning Paths
            </h2>
            <span className="cjh-section-meta">4 tracks · pick your focus</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {resolvedPaths.map((path, i) => {
              const Icon = path.icon;
              return (
                <motion.div
                  key={path.id}
                  variants={fadeUp}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link href={path.route} className="cjh-path-card group">
                    <div className="cjh-path-icon border bg-obsidian-elevated border-obsidian-border text-foreground">
                      <Icon size={20} />
                    </div>
                    <h3 className="text-[0.9375rem] font-semibold mb-1.5 group-hover:text-primary transition-colors relative z-10">
                      {path.title}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed relative z-10 flex-1">
                      {path.subtitle}
                    </p>
                    <span className="cjh-path-arrow relative z-10">
                      Open track <ArrowRight size={12} />
                    </span>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        <motion.section
          className="mb-14"
          aria-labelledby="roadmap-heading"
          variants={stagger}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, margin: "-40px" }}
        >
          <div className="cjh-section-header">
            <h2 id="roadmap-heading" className="cjh-section-title">
              <span className="cjh-section-icon">
                <Target size={16} />
              </span>{" "}
              Interview Roadmap
            </h2>
            <span className="cjh-section-meta">
              {topicCount} topics · {totalQuestions} questions
            </span>
          </div>
          <div className="cjh-roadmap grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {topicStats.map(({ topic, number, done, total, pct }, i) => (
              <motion.div
                key={topic.id}
                variants={fadeUp}
                transition={{ delay: i * 0.03 }}
              >
                <Link
                  href={`${questionsRoute}?topic=${topic.id}`}
                  className={`cjh-topic-card group ${
                    pct === 100 ? "cjh-topic-card--complete" : ""
                  }`}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span className="cjh-topic-emoji" aria-hidden="true">
                      {topic.icon}
                    </span>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold truncate group-hover:text-primary transition-colors">
                        {topic.title}
                      </h3>
                      <p className="text-[0.625rem] font-mono text-muted-foreground mt-0.5">
                        Topic {String(number).padStart(2, "0")} · {done}/{total} solved
                      </p>
                    </div>
                    {pct === 100 && (
                      <CheckCircle2
                        size={16}
                        className="text-success shrink-0"
                        aria-label="Complete"
                      />
                    )}
                  </div>
                  <Progress
                    value={pct}
                    className="h-1.5"
                    aria-label={`${topic.title} progress`}
                  />
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.section>

        <motion.section
          className="mb-14"
          aria-labelledby="most-asked-heading"
          variants={stagger}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, margin: "-40px" }}
        >
          <div className="cjh-section-header">
            <h2 id="most-asked-heading" className="cjh-section-title">
              <span className="cjh-section-icon">
                <Flame size={16} />
              </span>{" "}
              Most Asked Questions
            </h2>
            <Link
              href={`${questionsRoute}?filter=most-asked`}
              className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
            {mostAsked.map((entry, i) => (
              <motion.div
                key={entry.question.id}
                variants={fadeUp}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  href={getDetailPath(entry.question)}
                  className="cjh-question-card group"
                >
                  <div className="flex items-center gap-2 mb-2.5 flex-wrap">
                    <span className="font-mono text-[0.625rem] font-semibold px-2 py-0.5 rounded-md bg-primary/10 border border-primary/20 text-primary">
                      Q{String(entry.index + 1).padStart(2, "0")}
                    </span>
                    {entry.meta.difficulty && (
                      <CppDifficultyBadge difficulty={entry.meta.difficulty} />
                    )}
                  </div>
                  <h3 className="text-[0.875rem] font-semibold leading-snug mb-3 group-hover:text-primary transition-colors line-clamp-2 flex-1">
                    {entry.question.question}
                  </h3>
                  <div className="mt-auto">
                    {entry.meta.priority && (
                      <CppPriorityBadge priority={entry.meta.priority} />
                    )}
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.section>

        <motion.section
          className="mb-14"
          aria-labelledby="quick-revision-heading"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="cjh-revision-banner p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-6 relative z-10">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 text-primary text-xs font-medium mb-2">
                <Sparkles size={12} /> ~{quickRevisionMinutes} min revision
              </div>
              <h2
                id="quick-revision-heading"
                className="text-xl md:text-2xl font-semibold mb-2 flex items-center gap-2"
              >
                <Timer size={20} className="text-primary" /> Interview tomorrow?
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-lg">
                Skim the highest-priority questions first — theory, code, and one-line takeaways
                designed for last-minute revision.
              </p>
            </div>
            <Button
              type="button"
              onClick={() => router.push(`${questionsRoute}?filter=most-asked`)}
              className="cjh-btn-primary shrink-0"
            >
              Start Quick Revision <ArrowRight size={15} />
            </Button>
          </div>
        </motion.section>

        <motion.section
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          aria-label="Study stats"
          variants={stagger}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
        >
          {[
            {
              icon: Bookmark,
              label: "Bookmarks",
              value: bookmarkedCount,
              sub: "saved questions",
            },
            {
              icon: CheckCircle2,
              label: "Completed",
              value: doneCount,
              sub: `of ${totalQuestions} questions`,
            },
            {
              icon: Timer,
              label: "Full Read",
              value: `~${fullReadMinutes} min`,
              sub: "all answers",
            },
            {
              icon: Flame,
              label: "Quick Revision",
              value: `~${quickRevisionMinutes} min`,
              sub: "high-priority essentials",
            },
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                variants={fadeUp}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="cjh-footer-stat shadow-none">
                  <div className="cjh-footer-stat-icon border border-obsidian-border bg-obsidian-elevated text-muted-foreground">
                    <Icon size={14} />
                  </div>
                  <p className="text-xs font-medium text-muted-foreground mb-1">
                    {stat.label}
                  </p>
                  <p className="text-2xl font-semibold tabular-nums text-foreground">
                    {stat.value}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{stat.sub}</p>
                </Card>
              </motion.div>
            );
          })}
        </motion.section>
      </div>
    </div>
  );
}
