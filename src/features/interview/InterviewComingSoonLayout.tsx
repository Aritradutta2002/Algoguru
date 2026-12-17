"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronRight, Clock3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageContainer } from "@/components/layout/PagePrimitives";
import {
  INTERVIEW_LANGUAGE_LABELS,
  isInterviewLanguage,
} from "./interviewLanguage";

interface InterviewComingSoonLayoutProps {
  title: string;
  language?: string;
}

export default function InterviewComingSoonLayout({
  title,
  language: languageProp,
}: InterviewComingSoonLayoutProps) {
  const params = useParams<{ language?: string }>();
  const language = languageProp ?? params.language;
  const languageLabel = isInterviewLanguage(language)
    ? INTERVIEW_LANGUAGE_LABELS[language]
    : null;
  const backRoute = languageLabel ? `/interview/${language}` : "/interview";
  const qaRoute =
    language === "java"
      ? "/interview/java/core-java-qa"
      : languageLabel
        ? `/interview/${language}/language-questions`
        : "/interview";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PageContainer className="py-10 md:py-16 flex flex-col items-center justify-center min-h-[75vh]">
        <div className="w-full max-w-3xl space-y-6">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-mono text-muted-foreground"
          >
            <Link href="/interview" className="hover:text-primary transition-colors">
              Interview Prep
            </Link>
            {languageLabel && (
              <>
                <ChevronRight size={12} aria-hidden="true" />
                <Link href={backRoute} className="hover:text-primary transition-colors">
                  {languageLabel}
                </Link>
              </>
            )}
            <ChevronRight size={12} aria-hidden="true" />
            <span className="text-foreground font-medium">{title}</span>
          </nav>

          <Card className="rounded-[0.875rem] border border-border bg-card p-8 sm:p-10 shadow-none">
            <div className="flex flex-col items-start space-y-6">
              <Badge
                variant="outline"
                className="gap-1.5 rounded-full border-primary/25 bg-[var(--ag-tint)] px-3 py-1 font-mono text-xs font-semibold text-primary"
              >
                <Clock3 size={13} aria-hidden="true" />
                Under development
              </Badge>

              <div className="space-y-3">
                <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                  {title}
                </h1>

                {languageLabel && (
                  <p className="font-mono text-xs text-muted-foreground">
                    Track: {languageLabel} Interview Prep
                  </p>
                )}
              </div>

              <p className="text-sm sm:text-base leading-relaxed text-muted-foreground max-w-2xl">
                Interview preparation material for this track module is actively being
                authored. In the meantime, practice core interview questions, architecture
                trade-offs, and annotated code examples in the live question bank.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button
                  asChild
                  variant="accent"
                  className="max-sm:min-h-11"
                >
                  <Link href={qaRoute}>
                    Browse {languageLabel ?? "Interview"} Q&amp;A
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="max-sm:min-h-11"
                >
                  <Link href={backRoute}>
                    <ArrowLeft size={15} aria-hidden="true" />
                    Back to {languageLabel ?? "Interview"} Hub
                  </Link>
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </PageContainer>
    </div>
  );
}
