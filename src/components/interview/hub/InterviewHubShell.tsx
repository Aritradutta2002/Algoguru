"use client";

import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { ProgressRing } from "@/components/ui/progress-ring";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PageContainer } from "@/components/layout/PagePrimitives";
import { ResetProgressDialog } from "@/components/interview/ResetProgressDialog";
import { ContinueLearningCard } from "@/components/interview/java-hub/ContinueLearningCard";
import {
  CurriculumSection,
  type CurriculumTrackFilter,
} from "@/components/interview/java-hub/CurriculumSection";
import { LocalSectionNavigation } from "@/components/interview/java-hub/LocalSectionNavigation";
import {
  PracticeResources,
  type PracticeResourceItem,
} from "@/components/interview/java-hub/PracticeResources";
import { StudyPlanTimeline } from "@/components/interview/java-hub/StudyPlanTimeline";
import {
  handleSectionLinkClick,
  type SectionLink,
} from "@/components/interview/java-hub/useSectionNavigation";
import type {
  HotQuestion,
  PreparationSummary,
  StudyFocus,
  StudyPlanWeek,
  TopicStat,
} from "./interviewHubData";
import "@/styles/core-java-interview.css";

const DEFAULT_SECTIONS: readonly SectionLink[] = [
  { id: "overview", label: "Overview" },
  { id: "topics", label: "Topics" },
  { id: "practice", label: "Practice" },
  { id: "plan", label: "Study plan" },
];

export interface HubBreadcrumbItem {
  label: string;
  href?: string;
}

export interface HubFooterLink {
  id: string;
  label: string;
  href: string;
}

export interface HubFourthStat {
  label: string;
  value: string;
}

export interface HubResetConfig {
  title: string;
  description: string;
  impactLines: string[];
  reversibility: string;
  onConfirm: () => void;
}

export interface InterviewHubShellProps {
  documentTitle: string;
  breadcrumbs: readonly HubBreadcrumbItem[];
  eyebrow: string;
  title: string;
  description: string;
  loading: boolean;
  summary: PreparationSummary;
  fourthStat?: HubFourthStat;
  focus: StudyFocus;
  questionBankHref: string;
  mostAskedHref: string;
  topicStats: TopicStat[];
  hotQuestions: HotQuestion[];
  hotQuestionsDescription: string;
  searchPlaceholder: string;
  trackFilters?: readonly CurriculumTrackFilter[];
  resources: readonly PracticeResourceItem[];
  weeks: StudyPlanWeek[];
  progressNote?: string;
  resetConfig: HubResetConfig;
  footerNote: string;
  footerLinks: readonly HubFooterLink[];
}

export function InterviewHubShell({
  documentTitle,
  breadcrumbs,
  eyebrow,
  title,
  description,
  loading,
  summary,
  fourthStat,
  focus,
  questionBankHref,
  mostAskedHref,
  topicStats,
  hotQuestions,
  hotQuestionsDescription,
  searchPlaceholder,
  trackFilters,
  resources,
  weeks,
  progressNote = "Marks you make are saved to your AlgoGuru account as you study.",
  resetConfig,
  footerNote,
  footerLinks,
}: InterviewHubShellProps) {
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    const previous = document.title;
    document.title = documentTitle;
    return () => {
      document.title = previous;
    };
  }, [documentTitle]);

  const primaryAction =
    focus.kind === "loading"
      ? { label: "Open question bank", href: questionBankHref }
      : { label: focus.ctaLabel, href: focus.ctaHref };

  return (
    <div className="cjh-page">
      <PageContainer className="cjh-page-inner">
        <Breadcrumb className="cjh-breadcrumb" aria-label="Breadcrumb">
          <BreadcrumbList>
            {breadcrumbs.map((crumb, index) => {
              const isLast = index === breadcrumbs.length - 1;
              return (
                <Fragment key={`${crumb.label}-${index}`}>
                  {index > 0 && <BreadcrumbSeparator>/</BreadcrumbSeparator>}
                  <BreadcrumbItem>
                    {isLast || !crumb.href ? (
                      <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink asChild>
                        <Link href={crumb.href}>{crumb.label}</Link>
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </Fragment>
              );
            })}
          </BreadcrumbList>
        </Breadcrumb>

        <LocalSectionNavigation sections={DEFAULT_SECTIONS} />

        <header id="overview" className="cjh-header cjh-anchor">
          <div className="cjh-header-main">
            <p className="cjh-header-eyebrow">
              <Sparkles size={12} aria-hidden="true" />
              {eyebrow}
            </p>
            <h1 className="cjh-header-title">{title}</h1>
            <p className="cjh-header-desc">{description}</p>

            <div className="cjh-header-actions">
              <Button asChild variant="accent" className="cjh-btn-primary">
                <Link href={primaryAction.href}>
                  {primaryAction.label}
                  <ArrowRight size={15} />
                </Link>
              </Button>
              <a
                href="#topics"
                className="cjh-btn-secondary"
                onClick={(event) => handleSectionLinkClick(event, "topics")}
              >
                Browse all topics
              </a>
            </div>
          </div>

          <aside className="cjh-progress-panel" aria-label="Preparation progress">
            <h2 className="cjh-progress-panel-title">Preparation progress</h2>
            <div className="cjh-progress-panel-stat">
              <ProgressRing
                value={loading ? 0 : summary.overallPct}
                size={56}
                strokeWidth={5}
                trackClassName="stroke-border/80"
                indicatorClassName="stroke-primary"
              >
                <span className="cjh-num text-[0.6875rem] font-semibold text-foreground">
                  {loading ? "—" : `${summary.overallPct}%`}
                </span>
              </ProgressRing>
              <div className="flex flex-col">
                <span className="cjh-progress-panel-pct">
                  {loading ? "—" : `${summary.overallPct}%`}
                </span>
                <span className="cjh-progress-panel-label">Complete</span>
              </div>
            </div>
            {!loading && summary.totalQuestions > 0 && (
              <Progress
                value={summary.overallPct}
                className="cjh-summary-bar"
                aria-label={`Overall preparation progress: ${summary.studiedQuestions} of ${summary.totalQuestions} questions studied`}
              />
            )}
            <dl className="cjh-summary">
              <div className="cjh-summary-item">
                <dt>Overall complete</dt>
                <dd className="cjh-num">
                  {loading ? "—" : `${summary.overallPct}%`}
                </dd>
              </div>
              <div className="cjh-summary-item">
                <dt>Questions studied</dt>
                <dd className="cjh-num">
                  {loading
                    ? "—"
                    : `${summary.studiedQuestions} of ${summary.totalQuestions}`}
                </dd>
              </div>
              <div className="cjh-summary-item">
                <dt>Topics complete</dt>
                <dd className="cjh-num">
                  {loading
                    ? "—"
                    : `${summary.completedTopics} of ${summary.totalTopics}`}
                </dd>
              </div>
              {fourthStat && (
                <div className="cjh-summary-item">
                  <dt>{fourthStat.label}</dt>
                  <dd className="cjh-num">{fourthStat.value}</dd>
                </div>
              )}
            </dl>
          </aside>
        </header>

        <section
          className="cjh-section cjh-anchor"
          aria-labelledby="continue-heading"
        >
          <h2
            id="continue-heading"
            className="cjh-section-title cjh-section-title--lg"
          >
            Continue learning
          </h2>
          <ContinueLearningCard focus={focus} mostAskedHref={mostAskedHref} />
        </section>

        <section
          id="topics"
          className="cjh-section cjh-anchor"
          aria-labelledby="topics-heading"
        >
          <div className="cjh-section-head">
            <h2
              id="topics-heading"
              className="cjh-section-title cjh-section-title--lg"
            >
              Topics
            </h2>
            <p className="cjh-section-desc">
              The curriculum in order. Each row shows how far you are and opens
              the topic in the question bank.
            </p>
          </div>
          <CurriculumSection
            topics={topicStats}
            hotQuestions={hotQuestions}
            searchPlaceholder={searchPlaceholder}
            hotQuestionsDescription={hotQuestionsDescription}
            trackFilters={trackFilters}
          />
        </section>

        <section
          id="practice"
          className="cjh-section cjh-anchor"
          aria-labelledby="practice-heading"
        >
          <div className="cjh-section-head">
            <h2
              id="practice-heading"
              className="cjh-section-title cjh-section-title--lg"
            >
              Practice and resources
            </h2>
            <p className="cjh-section-desc">
              Question banks, focused tracks and references, each keeping its
              own progress.
            </p>
          </div>
          <PracticeResources items={resources} />
        </section>

        <section
          id="plan"
          className="cjh-section cjh-anchor"
          aria-labelledby="plan-heading"
        >
          <div className="cjh-section-head">
            <h2
              id="plan-heading"
              className="cjh-section-title cjh-section-title--lg"
            >
              Four-week study plan
            </h2>
            <p className="cjh-section-desc">
              A recommended order over the curriculum. Week progress reflects the
              questions you have studied.
            </p>
          </div>
          <StudyPlanTimeline weeks={weeks} />
        </section>

        <section className="cjh-manage" aria-labelledby="manage-heading">
          <div className="cjh-manage-copy">
            <h2 id="manage-heading" className="cjh-manage-title">
              Learning progress
            </h2>
            <p className="cjh-manage-desc">{progressNote}</p>
          </div>
          {!loading && summary.studiedQuestions > 0 && (
            <Button
              type="button"
              variant="ghost"
              className="cjh-btn-quiet-danger"
              onClick={() => setResetOpen(true)}
            >
              Reset progress
            </Button>
          )}
        </section>

        <footer className="cjh-footer">
          <p className="cjh-footer-note">{footerNote}</p>
          <nav className="cjh-footer-nav" aria-label="Interview tracks">
            {footerLinks.map((link) => (
              <Link key={link.id} href={link.href} className="cjh-footer-link">
                {link.label}
              </Link>
            ))}
          </nav>
        </footer>
      </PageContainer>

      <ResetProgressDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        onConfirm={() => {
          resetConfig.onConfirm();
          setResetOpen(false);
        }}
        title={resetConfig.title}
        description={resetConfig.description}
        impactLines={resetConfig.impactLines}
        reversibility={resetConfig.reversibility}
      />
    </div>
  );
}
