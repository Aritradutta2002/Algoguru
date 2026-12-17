"use client";

import { Button } from "@/components/ui/button";

export type MobileTab = "problem" | "code" | "results";

export function MobileTabs({
  active,
  onChange,
}: {
  active: MobileTab;
  onChange: (tab: MobileTab) => void;
}) {
  const tabs: { id: MobileTab; label: string }[] = [
    { id: "problem", label: "Problem" },
    { id: "code", label: "Code" },
    { id: "results", label: "Results" },
  ];

  return (
    <nav
      aria-label="Workspace sections"
      className="mt-2 flex flex-shrink-0 overflow-hidden rounded-xl border border-border/60 bg-card"
    >
      {tabs.map((t) => (
        <Button
          key={t.id}
          type="button"
          variant="bare"
          size="bare"
          onClick={() => onChange(t.id)}
          aria-current={active === t.id ? "page" : undefined}
          className={`flex-1 rounded-none py-3 text-sm font-medium transition-colors ${
            active === t.id
              ? "bg-foreground/5 text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {t.label}
        </Button>
      ))}
    </nav>
  );
}
