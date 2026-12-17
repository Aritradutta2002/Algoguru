"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BrainCircuit,
  Code2,
  Coffee,
  MonitorSmartphone,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageContainer, PageHeader } from "@/components/layout/PagePrimitives";
import { coreJavaInterviewTopics } from "@/data/coreJavaInterviewData";
import { cppInterviewTopics } from "@/data/cppInterviewData";
import { pythonInterviewTopics } from "@/data/pythonInterviewData";
import { frontendInterviewTopics } from "@/data/frontendInterviewData";
import { getAllCoreJavaQuestions } from "@/lib/coreJavaQuestionIndex";
import { getTotalCppQuestionCount } from "@/lib/cppQuestionIndex";
import { getTotalQuestionCount as getTotalPythonQuestionCount } from "@/lib/pythonQuestionIndex";
import { getFrontendTotalQuestionCount } from "@/lib/frontendQuestionIndex";
import JavaInterviewHubView from "./JavaInterviewHubView";
import CppInterviewHubView from "./CppInterviewHubView";
import PythonInterviewHubView from "./PythonInterviewHubView";
import { isInterviewLanguage } from "./interviewLanguage";

interface LanguageOption {
  id: "java" | "cpp" | "python" | "frontend";
  eyebrow: string;
  label: string;
  subtitle: string;
  meta: string;
  icon: ReactNode;
}

const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    id: "java",
    eyebrow: "Language",
    label: "Java",
    subtitle: "Core Java, JVM internals, Spring Boot, concurrency and system design",
    meta: `${coreJavaInterviewTopics.length} topics · ${getAllCoreJavaQuestions().length}+ questions`,
    icon: <Coffee size={20} />,
  },
  {
    id: "cpp",
    eyebrow: "Language",
    label: "C++",
    subtitle: "RAII, smart pointers, OOP, STL containers, templates and modern C++",
    meta: `${cppInterviewTopics.length} topics · ${getTotalCppQuestionCount()} questions`,
    icon: <Code2 size={20} />,
  },
  {
    id: "python",
    eyebrow: "Language",
    label: "Python",
    subtitle: "Data model, generators, decorators, memory, GIL and asyncio concurrency",
    meta: `${pythonInterviewTopics.length} topics · ${getTotalPythonQuestionCount()} questions`,
    icon: <BrainCircuit size={20} />,
  },
  {
    id: "frontend",
    eyebrow: "Track",
    label: "Frontend Interview",
    subtitle: "JavaScript, React, Angular, browser internals, security and system design",
    meta: `${frontendInterviewTopics.length} topics · ${getFrontendTotalQuestionCount()} questions`,
    icon: <MonitorSmartphone size={20} />,
  },
];

const MotionLink = motion.create(Link);

export default function InterviewHubView({
  language: languageProp,
}: {
  language?: string;
}) {
  const router = useRouter();
  const params = useParams<{ language?: string }>();
  const language = languageProp ?? params.language;

  const selectedLanguage = isInterviewLanguage(language) ? language : null;

  useEffect(() => {
    if (language && !selectedLanguage) {
      router.replace("/interview");
    }
  }, [language, selectedLanguage, router]);

  if (selectedLanguage === "java") {
    return <JavaInterviewHubView />;
  }
  if (selectedLanguage === "cpp") {
    return <CppInterviewHubView />;
  }
  if (selectedLanguage === "python") {
    return <PythonInterviewHubView />;
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PageHeader
        eyebrow="Interview preparation"
        title="Choose your interview track"
        description="Select Java, C++, Python, or Frontend to open a unified curriculum hub with topic progress, most-asked questions, and a four-week study plan."
      />

      <PageContainer className="py-10 md:py-12 space-y-8">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {LANGUAGE_OPTIONS.map((option, index) => (
            <MotionLink
              key={option.id}
              href={`/interview/${option.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04, duration: 0.25, ease: "easeOut" }}
              className="group focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-[0.875rem]"
            >
              <Card className="relative flex min-h-[252px] h-full flex-col overflow-hidden rounded-[0.875rem] border border-border bg-card p-6 shadow-none transition-colors hover:border-primary/40">
                <div className="relative flex h-full flex-col">
                  <div className="mb-5 flex items-center justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-primary/20 bg-[var(--ag-tint)] text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      {option.icon}
                    </div>
                    <Badge
                      variant="outline"
                      className="rounded-full border-border bg-muted/45 px-2.5 py-0.5 text-[0.72rem] font-medium text-muted-foreground"
                    >
                      {option.eyebrow}
                    </Badge>
                  </div>

                  <div className="flex-1">
                    <h2 className="font-display text-xl font-[650] tracking-[-0.025em] text-foreground transition-colors group-hover:text-primary">
                      {option.label}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {option.subtitle}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-border/70 pt-4">
                    <span className="font-mono text-xs tabular-nums text-muted-foreground">
                      {option.meta}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                      Open track
                      <ArrowRight
                        size={14}
                        className="transition-transform group-hover:translate-x-0.5"
                      />
                    </span>
                  </div>
                </div>
              </Card>
            </MotionLink>
          ))}
        </div>
      </PageContainer>
    </div>
  );
}
