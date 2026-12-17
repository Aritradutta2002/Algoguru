"use client";

import { useRef, type KeyboardEvent } from "react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface PaneTabItem<T extends string> {
  id: T;
  label: string;
  icon?: LucideIcon;
  /** Small count shown after the label (e.g. number of submissions). */
  count?: number;
  /** Coloured dot after the label, e.g. the verdict of the last run. */
  tone?: "pass" | "fail" | "warn" | null;
}

export interface PaneTabsProps<T extends string> {
  tabs: PaneTabItem<T>[];
  active: T;
  onChange: (id: T) => void;
  /** Accessible name for the tab list. */
  label: string;
  /** Prefix for the generated `${prefix}-tab-${id}` / `${prefix}-panel` ids. */
  idPrefix: string;
}

/**
 * Tab strip for a card header. Follows the WAI-ARIA tabs pattern: one tab is
 * in the tab order, and the arrow keys move between tabs.
 */
export function PaneTabs<T extends string>({
  tabs,
  active,
  onChange,
  label,
  idPrefix,
}: PaneTabsProps<T>) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const index = tabs.findIndex((t) => t.id === active);
    if (index < 0) return;
    const step = event.key === "ArrowRight" ? 1 : -1;
    const next = tabs[(index + step + tabs.length) % tabs.length];
    event.preventDefault();
    onChange(next.id);
    refs.current[next.id]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className="flex items-center gap-0.5"
    >
      {tabs.map((tab) => {
        const selected = tab.id === active;
        const Icon = tab.icon;
        return (
          <Button
            key={tab.id}
            ref={(el) => {
              refs.current[tab.id] = el;
            }}
            type="button"
            variant="bare"
            size="bare"
            role="tab"
            id={`${idPrefix}-tab-${tab.id}`}
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            className="lc-pane-tab"
          >
            {Icon && <Icon aria-hidden="true" />}
            {tab.label}
            {typeof tab.count === "number" && tab.count > 0 && (
              <span className="text-[11px] font-normal text-muted-foreground">
                {tab.count}
              </span>
            )}
            {tab.tone && (
              <span
                className="lc-dot"
                data-tone={tab.tone}
                role="img"
                aria-label={
                  tab.tone === "pass"
                    ? "Last run passed"
                    : tab.tone === "fail"
                      ? "Last run failed"
                      : "Last run did not complete"
                }
              />
            )}
          </Button>
        );
      })}
    </div>
  );
}
