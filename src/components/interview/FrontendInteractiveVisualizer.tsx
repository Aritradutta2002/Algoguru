"use client";

import { useState, type ReactNode } from "react";
import { RotateCcw, SkipBack, SkipForward } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface StepFrame {
  label: string;
  explanation: string;
  callStack: string[];
  microtasks: string[];
  macrotasks: string[];
  consoleOut: string[];
  activeLine: number;
}

const EVENT_LOOP_CODE = [
  "console.log('1: sync start');",
  "setTimeout(() => console.log('2: timeout'), 0);",
  "Promise.resolve().then(() => console.log('3: microtask 1'));",
  "queueMicrotask(() => console.log('4: microtask 2'));",
  "console.log('5: sync end');",
];

const EVENT_LOOP_STEPS: StepFrame[] = [
  {
    label: "Initial state",
    explanation: "Script enters the global execution context; queues are empty.",
    callStack: ["<global>"],
    microtasks: [],
    macrotasks: [],
    consoleOut: [],
    activeLine: -1,
  },
  {
    label: "Run synchronous log #1",
    explanation: "console.log('1: sync start') executes immediately on the Call Stack.",
    callStack: ["<global>", "console.log('1')"],
    microtasks: [],
    macrotasks: [],
    consoleOut: ["1: sync start"],
    activeLine: 0,
  },
  {
    label: "Schedule setTimeout(0)",
    explanation: "Timer API registers the callback in the Macrotask (Task) Queue after >= 0ms.",
    callStack: ["<global>", "setTimeout(...)"],
    microtasks: [],
    macrotasks: ["() => log('2: timeout')"],
    consoleOut: ["1: sync start"],
    activeLine: 1,
  },
  {
    label: "Queue Promise.then",
    explanation: "Fulfilled Promise pushes its .then() reaction onto the Microtask Queue.",
    callStack: ["<global>", "Promise.then(...)"],
    microtasks: ["() => log('3: microtask 1')"],
    macrotasks: ["() => log('2: timeout')"],
    consoleOut: ["1: sync start"],
    activeLine: 2,
  },
  {
    label: "Queue queueMicrotask",
    explanation: "queueMicrotask appends a second job to the Microtask Queue behind microtask 1.",
    callStack: ["<global>", "queueMicrotask(...)"],
    microtasks: ["() => log('3: microtask 1')", "() => log('4: microtask 2')"],
    macrotasks: ["() => log('2: timeout')"],
    consoleOut: ["1: sync start"],
    activeLine: 3,
  },
  {
    label: "Run synchronous log #5",
    explanation: "Synchronous script finishes and pops <global> off the Call Stack.",
    callStack: [],
    microtasks: ["() => log('3: microtask 1')", "() => log('4: microtask 2')"],
    macrotasks: ["() => log('2: timeout')"],
    consoleOut: ["1: sync start", "5: sync end"],
    activeLine: 4,
  },
  {
    label: "Drain ALL Microtasks first",
    explanation: "Call stack is empty -> Event Loop drains every microtask before any macrotask or paint!",
    callStack: ["microtask 1 -> microtask 2"],
    microtasks: [],
    macrotasks: ["() => log('2: timeout')"],
    consoleOut: ["1: sync start", "5: sync end", "3: microtask 1", "4: microtask 2"],
    activeLine: 2,
  },
  {
    label: "Execute next Macrotask",
    explanation: "Microtask queue is empty -> Event Loop pops one macrotask (setTimeout) and runs it.",
    callStack: ["() => log('2: timeout')"],
    microtasks: [],
    macrotasks: [],
    consoleOut: [
      "1: sync start",
      "5: sync end",
      "3: microtask 1",
      "4: microtask 2",
      "2: timeout",
    ],
    activeLine: 1,
  },
];

function QueueList({
  title,
  items,
  emptyLabel,
  accentClass,
}: {
  title: string;
  items: string[];
  emptyLabel: string;
  accentClass: string;
}) {
  return (
    <div className="rounded-lg border border-border/50 bg-background/60 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </span>
        <span className="font-mono text-[0.625rem] text-muted-foreground">
          {items.length}
        </span>
      </div>
      {items.length === 0 ? (
        <p className="text-xs italic text-muted-foreground/60">{emptyLabel}</p>
      ) : (
        <ul className="space-y-1.5">
          {items.map((item, idx) => (
            <li
              key={`${title}-${idx}-${item}`}
              className={`rounded-md border px-2.5 py-1.5 font-mono text-xs ${accentClass}`}
            >
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function EventLoopVisualizer() {
  const [stepIndex, setStepIndex] = useState(0);
  const step = EVENT_LOOP_STEPS[stepIndex];

  return (
    <div className="rounded-xl border border-border/60 bg-card/60 p-4 md:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge variant="outline" className="mb-1 border-primary/30 bg-primary/10 text-primary text-[0.6875rem]">
            Interactive Event Loop Trace
          </Badge>
          <h3 className="text-sm font-semibold text-foreground">
            Step {stepIndex + 1} of {EVENT_LOOP_STEPS.length}: {step.label}
          </h3>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            disabled={stepIndex === 0}
            aria-label="Previous event loop step"
          >
            <SkipBack size={14} />
          </Button>
          <Button
            type="button"
            variant="accent"
            size="sm"
            onClick={() =>
              setStepIndex((i) => Math.min(EVENT_LOOP_STEPS.length - 1, i + 1))
            }
            disabled={stepIndex === EVENT_LOOP_STEPS.length - 1}
          >
            Next step <SkipForward size={14} />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setStepIndex(0)}
            aria-label="Reset event loop trace"
          >
            <RotateCcw size={14} />
          </Button>
        </div>
      </div>

      <p className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-xs leading-relaxed text-foreground/90">
        {step.explanation}
      </p>

      <div className="grid gap-3 lg:grid-cols-[1.1fr_1.4fr]">
        <div className="rounded-lg border border-border/50 bg-background/80 p-3 font-mono text-xs space-y-1">
          <p className="mb-2 text-[0.6875rem] font-sans font-semibold uppercase tracking-wider text-muted-foreground">
            Source Snippet
          </p>
          {EVENT_LOOP_CODE.map((line, idx) => (
            <div
              key={line}
              className={`rounded px-2 py-1 transition-colors ${
                step.activeLine === idx
                  ? "bg-primary/15 text-primary font-semibold"
                  : "text-muted-foreground"
              }`}
            >
              <span className="mr-2 opacity-50">{idx + 1}.</span>
              {line}
            </div>
          ))}
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          <QueueList
            title="Call Stack"
            items={step.callStack}
            emptyLabel="(empty stack)"
            accentClass="border-primary/30 bg-primary/10 text-foreground"
          />
          <QueueList
            title="Microtask Queue"
            items={step.microtasks}
            emptyLabel="(empty)"
            accentClass="border-warning/35 bg-warning/10 text-foreground"
          />
          <QueueList
            title="Macrotask Queue"
            items={step.macrotasks}
            emptyLabel="(empty)"
            accentClass="border-info/35 bg-info/10 text-foreground"
          />
          <QueueList
            title="Console Output"
            items={step.consoleOut}
            emptyLabel="(nothing logged yet)"
            accentClass="border-success/35 bg-success/10 text-foreground"
          />
        </div>
      </div>
    </div>
  );
}

const REACT_PHASES = [
  {
    id: "render",
    title: "1. Render (Pure)",
    timing: "Interruptible (Concurrent Lanes)",
    color: "border-info/40 bg-info/10 text-info",
    summary:
      "Calls component functions, evaluates JSX, diffs Fiber nodes against current tree, and flags placements/updates. Zero DOM mutations happen here.",
    hooks: ["Component body", "useState / useReducer updaters", "useMemo calculations"],
  },
  {
    id: "mutation",
    title: "2. Commit: Mutation",
    timing: "Synchronous (Before Paint)",
    color: "border-primary/40 bg-primary/10 text-primary",
    summary:
      "Applies DOM inserts, attribute patches, and deletions; detaches old refs. Never yields mid-commit so users never see partial UI.",
    hooks: ["DOM updates", "Old ref.current = null"],
  },
  {
    id: "layout",
    title: "3. Commit: Layout",
    timing: "Synchronous (Before Paint)",
    color: "border-warning/40 bg-warning/10 text-warning",
    summary:
      "Attaches new refs and runs useLayoutEffect synchronously before the browser paints pixels—ideal for measuring layout without flicker.",
    hooks: ["New ref.current attached", "useLayoutEffect cleanup & setup"],
  },
  {
    id: "paint",
    title: "4. Browser Paint",
    timing: "Visual Frame",
    color: "border-accent/40 bg-accent/10 text-accent-foreground",
    summary:
      "Browser rasterizes and composites the updated DOM pixels onto the user's screen.",
    hooks: ["Layout -> Paint -> Composite"],
  },
  {
    id: "passive",
    title: "5. Passive Effects",
    timing: "Async (After Paint)",
    color: "border-success/40 bg-success/10 text-success",
    summary:
      "Runs useEffect cleanups from previous renders followed by new effect setups without blocking visual paint.",
    hooks: ["useEffect cleanup", "useEffect setup (subscriptions, fetch, analytics)"],
  },
];

function ReactLifecycleVisualizer() {
  const [activeId, setActiveId] = useState(REACT_PHASES[0].id);
  const current = REACT_PHASES.find((p) => p.id === activeId) ?? REACT_PHASES[0];

  return (
    <div className="rounded-xl border border-border/60 bg-card/60 p-4 md:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Badge variant="outline" className="mb-1 border-info/30 bg-info/10 text-info text-[0.6875rem]">
            Interactive React Phase Explorer
          </Badge>
          <h3 className="text-sm font-semibold text-foreground">
            Click a phase to inspect what runs &amp; when the browser paints
          </h3>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-5">
        {REACT_PHASES.map((phase) => {
          const selected = phase.id === current.id;
          return (
            <Button
              key={phase.id}
              type="button"
              variant="bare"
              size="bare"
              onClick={() => setActiveId(phase.id)}
              aria-pressed={selected}
              className={`rounded-lg border p-2.5 text-left transition-all ${
                selected
                  ? `${phase.color} ring-1 ring-current`
                  : "border-border/50 bg-background/60 text-muted-foreground hover:bg-muted/40 hover:text-foreground"
              }`}
            >
              <span className="block text-xs font-semibold leading-snug">{phase.title}</span>
              <span className="mt-1 block text-[0.625rem] opacity-80">{phase.timing}</span>
            </Button>
          );
        })}
      </div>

      <div className="rounded-lg border border-border/50 bg-background/70 p-3.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-foreground">{current.title}</span>
          <Badge variant="outline" className="text-[0.625rem] font-mono">
            {current.timing}
          </Badge>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">{current.summary}</p>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {current.hooks.map((hook) => (
            <span
              key={hook}
              className="rounded-md border border-border/50 bg-muted/40 px-2 py-0.5 font-mono text-[0.6875rem] text-foreground"
            >
              {hook}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

const ANGULAR_MODES = {
  default: {
    label: "Default (Zone.js)",
    badge: "Checks entire tree",
    summary:
      "Any async event (click, timer, XHR) triggers Zone.js ApplicationRef.tick(), checking AppComponent and every descendant subtree regardless of whether inputs changed.",
    nodes: [
      { name: "AppComponent", status: "checked" },
      { name: "SidebarComponent", status: "checked" },
      { name: "DashboardComponent", status: "checked" },
      { name: "ChartLeaf (clicked)", status: "updated" },
    ],
  },
  onpush: {
    label: "OnPush (Dirty Marking)",
    badge: "Checks marked branch only",
    summary:
      "Skips untouched sibling subtrees completely. Only components along the ancestor path from the event/async-pipe/signal consumer to root are checked.",
    nodes: [
      { name: "AppComponent", status: "checked" },
      { name: "SidebarComponent", status: "skipped" },
      { name: "DashboardComponent", status: "checked" },
      { name: "ChartLeaf (clicked)", status: "updated" },
    ],
  },
  zoneless: {
    label: "Zoneless + Signals",
    badge: "Fine-grained local check",
    summary:
      "No Zone.js monkey-patching. Signal reads notify only the exact template views that depend on the mutated signal, delivering minimal work and smaller bundles.",
    nodes: [
      { name: "AppComponent", status: "skipped" },
      { name: "SidebarComponent", status: "skipped" },
      { name: "DashboardComponent", status: "skipped" },
      { name: "ChartLeaf (signal changed)", status: "updated" },
    ],
  },
} as const;

function AngularChangeDetectionVisualizer() {
  const [mode, setMode] = useState<keyof typeof ANGULAR_MODES>("onpush");
  const current = ANGULAR_MODES[mode];

  return (
    <div className="rounded-xl border border-border/60 bg-card/60 p-4 md:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Badge variant="outline" className="mb-1 border-destructive/30 bg-destructive/10 text-destructive text-[0.6875rem]">
            Interactive Angular Change Detection
          </Badge>
          <h3 className="text-sm font-semibold text-foreground">
            Compare tree traversal when ChartLeaf updates
          </h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(ANGULAR_MODES) as Array<keyof typeof ANGULAR_MODES>).map((key) => (
            <Button
              key={key}
              type="button"
              size="sm"
              variant={mode === key ? "accent" : "outline"}
              onClick={() => setMode(key)}
            >
              {ANGULAR_MODES[key].label}
            </Button>
          ))}
        </div>
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">
        <strong className="text-foreground">{current.badge}:</strong> {current.summary}
      </p>

      <div className="grid gap-2 sm:grid-cols-4">
        {current.nodes.map((node) => {
          const style =
            node.status === "updated"
              ? "border-success/50 bg-success/10 text-success"
              : node.status === "checked"
                ? "border-warning/40 bg-warning/10 text-warning"
                : "border-border/40 bg-background/50 text-muted-foreground opacity-70";
          return (
            <div key={node.name} className={`rounded-lg border p-3 ${style}`}>
              <p className="text-xs font-semibold text-foreground">{node.name}</p>
              <span className="mt-1 inline-block font-mono text-[0.6875rem] uppercase">
                {node.status}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const RXJS_OPERATORS = {
  switchMap: {
    title: "switchMap — Cancel previous",
    timeline: "Req 1 [cancelled] -> Req 2 [cancelled] -> Req 3 [emits ✓]",
    useCase: "Typeahead search, route param fetches, live filters.",
  },
  mergeMap: {
    title: "mergeMap — Run all in parallel",
    timeline: "Req 1 [emits ✓] || Req 2 [emits ✓] || Req 3 [emits ✓] (any order)",
    useCase: "Independent deletes, parallel analytics events.",
  },
  concatMap: {
    title: "concatMap — Queue strictly in order",
    timeline: "Req 1 [✓] -> then Req 2 [✓] -> then Req 3 [✓]",
    useCase: "Sequential writes/saves where mutation order matters.",
  },
  exhaustMap: {
    title: "exhaustMap — Ignore while busy",
    timeline: "Req 1 [in-flight ✓] (Req 2 ignored, Req 3 ignored)",
    useCase: "Login/checkout submit buttons preventing double charges.",
  },
} as const;

function RxjsOperatorsVisualizer() {
  const [op, setOp] = useState<keyof typeof RXJS_OPERATORS>("switchMap");
  const current = RXJS_OPERATORS[op];

  return (
    <div className="rounded-xl border border-border/60 bg-card/60 p-4 md:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Badge variant="outline" className="mb-1 border-accent/40 bg-accent/10 text-foreground text-[0.6875rem]">
            Interactive RxJS Flattening Simulator
          </Badge>
          <h3 className="text-sm font-semibold text-foreground">
            3 rapid triggers (Req 1, Req 2, Req 3)
          </h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(RXJS_OPERATORS) as Array<keyof typeof RXJS_OPERATORS>).map((key) => (
            <Button
              key={key}
              type="button"
              size="sm"
              variant={op === key ? "accent" : "outline"}
              onClick={() => setOp(key)}
            >
              {key}
            </Button>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-border/50 bg-background/70 p-3.5 space-y-1.5">
        <p className="text-xs font-semibold text-foreground">{current.title}</p>
        <p className="rounded bg-muted/40 px-2.5 py-1.5 font-mono text-xs text-primary">
          {current.timeline}
        </p>
        <p className="text-xs text-muted-foreground">
          <strong className="text-foreground">Best fit:</strong> {current.useCase}
        </p>
      </div>
    </div>
  );
}

const CSS_TRIGGERS = [
  {
    prop: "width / height / top / left",
    stages: ["Layout (Reflow)", "Paint", "Composite"],
    cost: "Highest cost — recomputes geometry for element and siblings",
    tone: "text-destructive border-destructive/40 bg-destructive/10",
  },
  {
    prop: "background-color / color / box-shadow",
    stages: ["Paint", "Composite"],
    cost: "Medium cost — skips Layout, repaints pixels and uploads textures",
    tone: "text-warning border-warning/40 bg-warning/10",
  },
  {
    prop: "transform / opacity",
    stages: ["Composite (GPU)"],
    cost: "Lowest cost — skips Layout & Paint entirely on compositor thread",
    tone: "text-success border-success/40 bg-success/10",
  },
] as const;

function RenderPipelineVisualizer() {
  const [selectedIdx, setSelectedIdx] = useState(2);
  const current = CSS_TRIGGERS[selectedIdx];

  return (
    <div className="rounded-xl border border-border/60 bg-card/60 p-4 md:p-5 space-y-3">
      <div>
        <Badge variant="outline" className="mb-1 border-info/30 bg-info/10 text-info text-[0.6875rem]">
          Interactive Render Pipeline Cost Explorer
        </Badge>
        <h3 className="text-sm font-semibold text-foreground">
          Select a CSS change to see which browser pipeline stages re-run
        </h3>
      </div>

      <div className="flex flex-wrap gap-2">
        {CSS_TRIGGERS.map((item, idx) => (
          <Button
            key={item.prop}
            type="button"
            size="sm"
            variant={selectedIdx === idx ? "accent" : "outline"}
            onClick={() => setSelectedIdx(idx)}
          >
            {item.prop}
          </Button>
        ))}
      </div>

      <div className={`rounded-lg border p-3.5 space-y-2 ${current.tone}`}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-foreground">Triggered stages:</span>
          {current.stages.map((stage) => (
            <Badge key={stage} variant="outline" className="bg-background/80 font-mono text-[0.6875rem]">
              {stage}
            </Badge>
          ))}
        </div>
        <p className="text-xs text-foreground/90">{current.cost}</p>
      </div>
    </div>
  );
}

const INTERACTIVE_REGISTRY: Record<string, () => ReactNode> = {
  "js-event-loop-microtasks": () => <EventLoopVisualizer />,
  "fe-event-loop-web-apis": () => <EventLoopVisualizer />,
  "react-render-vs-commit": () => <ReactLifecycleVisualizer />,
  "react-useeffect-vs-uselayouteffect": () => <ReactLifecycleVisualizer />,
  "react-fiber-architecture": () => <ReactLifecycleVisualizer />,
  "ng-change-detection-strategies": () => <AngularChangeDetectionVisualizer />,
  "ng-zonejs-zoneless": () => <AngularChangeDetectionVisualizer />,
  "ng-observables-vs-promises-operators": () => <RxjsOperatorsVisualizer />,
  "fe-render-pipeline": () => <RenderPipelineVisualizer />,
  "fe-reflow-vs-repaint": () => <RenderPipelineVisualizer />,
  "fe-critical-rendering-path": () => <RenderPipelineVisualizer />,
};

export function FrontendInteractiveVisualizer({
  questionId,
}: {
  questionId: string;
}) {
  const renderFn = INTERACTIVE_REGISTRY[questionId];
  if (!renderFn) return null;
  return <div className="mb-4">{renderFn()}</div>;
}
