"use client";

import { useEffect } from "react";
import { Check, CircleDot, CircleDashed, X, ArrowRight, ListChecks } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { registerEscapeKeyHandler } from "@/lib/escapeKeyStack";
import type { NodeStatus, Roadmap, RoadmapNodeData } from "@/types/roadmapGraph";

interface RoadmapDetailPanelProps {
  roadmap: Roadmap;
  node: RoadmapNodeData | null;
  status: NodeStatus;
  onClose: () => void;
  onSelectPrereq: (id: string) => void;
  onSetStatus: (status: NodeStatus) => void;
}

/**
 * Right-side slide-in panel showing the full details of a single roadmap node.
 *
 * - Topic name + category + accent strip
 * - Long description
 * - Prerequisites list (clickable to jump to them)
 * - Recommended order + resource count
 * - Mark as Completed / In progress / Not started
 */
export function RoadmapDetailPanel({
  roadmap,
  node,
  status,
  onClose,
  onSelectPrereq,
  onSetStatus,
}: RoadmapDetailPanelProps) {
  // Close the topmost detail layer on Escape.
  useEffect(() => {
    if (!node) return;
    return registerEscapeKeyHandler(() => {
      onClose();
      return true;
    }, 2);
  }, [node, onClose]);

  if (!node) return null;

  const accent =
    node.accent ??
    roadmap.categories.find((c) => c.label === node.category)?.color ??
    "#A855F7";

  // Title lookup for prereqs
  const titleOf = (id: string) =>
    roadmap.nodes.find((n) => n.id === id)?.data.title ?? id;

  return (
    <Card
      role="dialog"
      aria-modal="false"
      aria-labelledby="rm-detail-title"
      className={cn(
        "pointer-events-auto absolute right-4 top-4 z-30 h-[calc(100%-2rem)] w-full max-w-md overflow-hidden rounded-2xl",
        "border-border/70 bg-card shadow-[0_16px_48px_-16px_rgb(0_0_0/0.45)]",
        "flex flex-col"
      )}
    >
      <div
        className="h-1 w-full shrink-0"
        style={{ background: accent }}
        aria-hidden="true"
      />
      <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-3 border-b border-border">
        <div className="min-w-0">
          <Badge
            variant="outline"
            className="border-transparent px-0 py-0 text-[0.6875rem] font-semibold uppercase tracking-wider"
            style={{ color: accent }}
          >
            {node.category}
          </Badge>
          <h2
            id="rm-detail-title"
            className="text-lg font-semibold tracking-tight leading-tight mt-0.5"
          >
            {node.title}
          </h2>
          {node.subtitle && (
            <p className="text-xs text-muted-foreground mt-1">
              {node.subtitle}
            </p>
          )}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onClose}
          aria-label="Close detail panel"
          className="shrink-0 h-8 w-8 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground [&_svg]:size-[15px]"
        >
          <X size={15} />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
        <section>
          <h3 className="text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
            About this topic
          </h3>
          <p className="text-sm leading-6 text-foreground font-medium">
            {node.description}
          </p>
        </section>

        <section className="grid grid-cols-2 gap-3">
          <StatTile
            label="Resources"
            value={`${node.resources}`}
            sub={node.resources === 1 ? "problem / item" : "problems / items"}
          />
          <StatTile
            label="Recommended order"
            value={`#${node.recommendedOrder}`}
            sub="in this roadmap"
          />
        </section>

        <section>
          <h3 className="text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1.5">
            <ListChecks size={11} />
            Prerequisites
          </h3>
          {(!node.prerequisites || node.prerequisites.length === 0) ? (
            <p className="text-xs text-muted-foreground italic">
              No prerequisites — this is a foundational topic.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {node.prerequisites.map((id) => (
                <li key={id}>
                  <Button
                    type="button"
                    variant="bare"
                    size="bare"
                    onClick={() => onSelectPrereq(id)}
                    className="w-full flex items-center gap-2 rounded-md border border-border bg-card px-3 py-1.5 text-left text-xs font-medium text-foreground hover:border-primary/40 hover:bg-muted transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40 whitespace-normal [&_svg]:size-3"
                  >
                    <ArrowRight size={12} className="text-muted-foreground" />
                    <span className="flex-1">{titleOf(id)}</span>
                    <span className="text-[0.625rem] uppercase tracking-widest text-muted-foreground">
                      jump
                    </span>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Status actions */}
        <section>
          <h3 className="text-[0.625rem] font-semibold uppercase tracking-widest text-muted-foreground mb-2">
            Update status
          </h3>
          <div className="grid grid-cols-3 gap-2">
            <StatusButton
              active={status === "not-started"}
              onClick={() => onSetStatus("not-started")}
              label="Not started"
              icon={<CircleDashed size={12} />}
              tone="muted"
            />
            <StatusButton
              active={status === "in-progress"}
              onClick={() => onSetStatus("in-progress")}
              label="In progress"
              icon={<CircleDot size={12} />}
              tone="amber"
            />
            <StatusButton
              active={status === "completed"}
              onClick={() => onSetStatus("completed")}
              label="Completed"
              icon={<Check size={12} strokeWidth={3} />}
              tone="emerald"
            />
          </div>
        </section>
      </div>

      {/* Footer */}
      <div className="shrink-0 border-t border-border/40 bg-muted/20 px-6 py-3 text-[0.625rem] uppercase tracking-widest text-muted-foreground font-semibold flex items-center justify-between">
        <span>
          Click a prerequisite to jump • Press Esc to close
        </span>
      </div>
    </Card>
  );
}

function StatTile({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <Card className="rounded-lg border-border bg-card p-3 shadow-none">
      <div className="text-[0.625rem] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="text-xl font-semibold tracking-tight leading-none mt-1">
        {value}
      </div>
      <div className="text-xs text-muted-foreground mt-1">{sub}</div>
    </Card>
  );
}

function StatusButton({
  active,
  onClick,
  label,
  icon,
  tone,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  icon: React.ReactNode;
  tone: "muted" | "amber" | "emerald";
}) {
  const toneCls = {
    muted: "border-border text-foreground/75 font-semibold hover:bg-muted",
    amber: "border-warning/30 text-warning hover:bg-warning/10",
    emerald: "border-success/30 text-success hover:bg-success/10",
  }[tone];
  const activeCls = {
    muted: "bg-muted text-foreground",
    amber: "bg-warning/15 text-warning ring-1 ring-warning/40",
    emerald: "bg-success/15 text-success ring-1 ring-success/40",
  }[tone];
  return (
    <Button
      type="button"
      variant="outline"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "h-auto flex-col items-center justify-center gap-1 rounded-lg bg-card px-2 py-2.5 text-[0.625rem] font-semibold uppercase tracking-wider transition-colors [&_svg]:size-3",
        toneCls,
        active && activeCls
      )}
    >
      {icon}
      <span>{label}</span>
    </Button>
  );
}
