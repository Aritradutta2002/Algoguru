import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "../types";
import { ngFundamentalsTopic } from "./topic1";
import { ngComponentsTemplatesTopic } from "./topic2";
import { ngChangeDetectionTopic } from "./topic3";

/**
 * Angular interview track — part 1.
 *
 * Three topics, 17 questions. Every question id starts with `ng-`, has an
 * entry in `angularMetaPart1`, and has a diagram in
 * `angularVisualizationsPart1`.
 */
export const angularTopicsPart1: InterviewTopic[] = [
  ngFundamentalsTopic,
  ngComponentsTemplatesTopic,
  ngChangeDetectionTopic,
];

export const angularMetaPart1: Record<string, FrontendQuestionMeta> = {
  "ng-what-is-angular": {
    slug: "angular-architecture-overview",
    difficulty: "easy",
    priority: "very-high",
    tags: ["architecture", "components", "dependency-injection", "ivy"],
    relatedQuestionIds: [
      "ng-standalone-bootstrap",
      "ng-modules-vs-standalone",
      "ng-change-detection-strategies",
    ],
    estimatedReadMinutes: 4,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-standalone-bootstrap": {
    slug: "standalone-bootstrap-application",
    difficulty: "medium",
    priority: "very-high",
    tags: ["standalone", "bootstrap", "providers", "cli"],
    relatedQuestionIds: [
      "ng-what-is-angular",
      "ng-modules-vs-standalone",
      "ng-cli-aot-jit",
    ],
    estimatedReadMinutes: 4,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-modules-vs-standalone": {
    slug: "ngmodules-vs-standalone-components",
    difficulty: "medium",
    priority: "high",
    tags: ["ngmodule", "standalone", "lazy-loading", "architecture"],
    relatedQuestionIds: [
      "ng-standalone-bootstrap",
      "ng-what-is-angular",
      "ng-cli-aot-jit",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-decorators-metadata": {
    slug: "angular-decorators-metadata",
    difficulty: "medium",
    priority: "high",
    tags: ["decorators", "metadata", "dependency-injection", "compiler"],
    relatedQuestionIds: [
      "ng-what-is-angular",
      "ng-component-io-signals",
      "ng-signal-inputs-queries",
    ],
    estimatedReadMinutes: 4,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-cli-aot-jit": {
    slug: "angular-cli-aot-vs-jit",
    difficulty: "medium",
    priority: "medium",
    tags: ["angular-cli", "aot", "jit", "build"],
    relatedQuestionIds: [
      "ng-standalone-bootstrap",
      "ng-modules-vs-standalone",
      "ng-change-detection-strategies",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-component-io-signals": {
    slug: "component-communication-input-output-signals",
    difficulty: "medium",
    priority: "very-high",
    tags: ["inputs", "outputs", "signals", "component-communication"],
    relatedQuestionIds: [
      "ng-signal-inputs-queries",
      "ng-lifecycle-hooks",
      "ng-viewchild-contentchild",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-template-control-flow": {
    slug: "built-in-control-flow-syntax",
    difficulty: "easy",
    priority: "very-high",
    tags: ["templates", "control-flow", "for-loop", "if-block"],
    relatedQuestionIds: [
      "ng-pipes-pure-impure",
      "ng-component-io-signals",
      "ng-content-projection",
    ],
    estimatedReadMinutes: 4,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-lifecycle-hooks": {
    slug: "component-lifecycle-hooks-order",
    difficulty: "medium",
    priority: "very-high",
    tags: ["lifecycle", "ngoninit", "ngafterviewinit", "change-detection"],
    relatedQuestionIds: [
      "ng-viewchild-contentchild",
      "ng-change-detection-strategies",
      "ng-expression-changed-error",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-viewchild-contentchild": {
    slug: "viewchild-contentchild-queries",
    difficulty: "medium",
    priority: "high",
    tags: ["viewchild", "contentchild", "queries", "dom"],
    relatedQuestionIds: [
      "ng-lifecycle-hooks",
      "ng-content-projection",
      "ng-signal-inputs-queries",
    ],
    estimatedReadMinutes: 4,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-content-projection": {
    slug: "content-projection-ng-content",
    difficulty: "easy",
    priority: "medium",
    tags: ["ng-content", "projection", "components", "slots"],
    relatedQuestionIds: [
      "ng-viewchild-contentchild",
      "ng-component-io-signals",
      "ng-template-control-flow",
    ],
    estimatedReadMinutes: 4,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-pipes-pure-impure": {
    slug: "pure-vs-impure-pipes",
    difficulty: "easy",
    priority: "medium",
    tags: ["pipes", "pure", "change-detection", "templates"],
    relatedQuestionIds: [
      "ng-template-control-flow",
      "ng-change-detection-strategies",
      "ng-signals-computed-effect",
    ],
    estimatedReadMinutes: 4,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-change-detection-strategies": {
    slug: "default-vs-onpush-change-detection",
    difficulty: "medium",
    priority: "very-high",
    tags: ["change-detection", "onpush", "performance", "signals"],
    relatedQuestionIds: [
      "ng-zonejs-zoneless",
      "ng-signals-computed-effect",
      "ng-expression-changed-error",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-zonejs-zoneless": {
    slug: "zonejs-and-zoneless-angular",
    difficulty: "hard",
    priority: "high",
    tags: ["zonejs", "zoneless", "change-detection", "performance"],
    relatedQuestionIds: [
      "ng-change-detection-strategies",
      "ng-signals-computed-effect",
      "ng-expression-changed-error",
    ],
    estimatedReadMinutes: 6,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-signals-computed-effect": {
    slug: "signals-computed-and-effect",
    difficulty: "medium",
    priority: "very-high",
    tags: ["signals", "computed", "effect", "reactivity"],
    relatedQuestionIds: [
      "ng-signal-inputs-queries",
      "ng-change-detection-strategies",
      "ng-rxjs-signals-interop",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-signal-inputs-queries": {
    slug: "signal-inputs-and-queries",
    difficulty: "hard",
    priority: "medium",
    tags: ["signal-inputs", "viewchild", "contentchild", "reactivity"],
    relatedQuestionIds: [
      "ng-component-io-signals",
      "ng-viewchild-contentchild",
      "ng-signals-computed-effect",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-rxjs-signals-interop": {
    slug: "rxjs-signals-interop",
    difficulty: "hard",
    priority: "high",
    tags: ["rxjs", "signals", "rxjs-interop", "streams"],
    relatedQuestionIds: [
      "ng-signals-computed-effect",
      "ng-zonejs-zoneless",
      "ng-change-detection-strategies",
    ],
    estimatedReadMinutes: 6,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-expression-changed-error": {
    slug: "expression-changed-after-checked",
    difficulty: "hard",
    priority: "high",
    tags: ["change-detection", "debugging", "ng0100", "lifecycle"],
    relatedQuestionIds: [
      "ng-lifecycle-hooks",
      "ng-change-detection-strategies",
      "ng-viewchild-contentchild",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
};

export const angularVisualizationsPart1: Record<string, Diagram> = {
  "ng-what-is-angular": {
    type: "layers",
    title: "Angular application architecture",
    data: [
      {
        label: "Application shell — bootstrap and root providers",
        color: "primary",
        children: [{ label: "main.ts" }, { label: "app.config.ts" }],
      },
      {
        label: "Component tree — components, directives, pipes",
        color: "info",
        children: [{ label: "Templates" }, { label: "Lifecycle" }],
      },
      {
        label: "Rendering — Ivy incremental DOM",
        color: "accent",
        children: [{ label: "Change detection" }, { label: "Renderer" }],
      },
      {
        label: "Services and DI — hierarchical injectors",
        color: "success",
        children: [{ label: "providedIn root" }, { label: "Route providers" }],
      },
      {
        label: "Platform and tooling — browser, server, CLI",
        color: "warning",
        children: [{ label: "SSR" }, { label: "Build pipeline" }],
      },
    ],
  },
  "ng-standalone-bootstrap": {
    type: "flow",
    title: "Standalone bootstrap sequence",
    direction: "horizontal",
    data: [
      { label: "main.ts — calls bootstrapApplication", color: "primary" },
      { label: "Providers — router, HTTP, app config", color: "info" },
      { label: "Root injector — EnvironmentInjector created", color: "accent" },
      { label: "AppComponent — template imports resolved", color: "success" },
      { label: "Router outlet — lazy routes load chunks", color: "warning" },
    ],
  },
  "ng-modules-vs-standalone": {
    type: "table-visual",
    title: "NgModule vs standalone component",
    data: [
      {
        label: "NgModule — module scope, declarations plus exports",
        color: "info",
        children: [{ label: "Shared feature barrels" }],
      },
      {
        label: "Standalone — component imports, explicit dependencies",
        color: "primary",
        children: [{ label: "Tree-shakable" }],
      },
      {
        label: "Interop — modules import standalone and vice versa",
        color: "success",
        children: [{ label: "Migration bridge" }],
      },
      {
        label: "Lazy loading — loadChildren module vs loadComponent",
        color: "accent",
        children: [{ label: "Route-level chunking" }],
      },
    ],
  },
  "ng-decorators-metadata": {
    type: "flow",
    title: "From decorator to runtime definition",
    direction: "vertical",
    data: [
      { label: "Decorator — @Component metadata object", color: "primary" },
      { label: "Compiler — static analysis during AOT build", color: "info" },
      { label: "Definition — ɵcmp, ɵdir, ɵprov emitted", color: "accent" },
      { label: "Runtime — DI factory plus Ivy instructions", color: "success" },
      { label: "Template — bindings update the DOM", color: "warning" },
    ],
  },
  "ng-cli-aot-jit": {
    type: "table-visual",
    title: "AOT vs JIT compilation",
    data: [
      {
        label: "AOT — build-time compile, full template type check",
        color: "primary",
        children: [{ label: "Smaller bundle" }],
      },
      {
        label: "JIT — browser compile, runtime template errors",
        color: "warning",
        children: [{ label: "Includes compiler" }],
      },
      {
        label: "Dev server — esbuild plus Vite, fast rebuilds",
        color: "info",
        children: [{ label: "HMR" }],
      },
      {
        label: "Production — optimization, hashing, budgets",
        color: "success",
        children: [{ label: "CI build" }],
      },
    ],
  },
  "ng-component-io-signals": {
    type: "graph",
    title: "Parent-child component communication",
    data: {
      nodes: [
        { id: "parent", label: "Parent component", x: 12, y: 50, color: "primary" },
        { id: "input", label: "input() / @Input", x: 38, y: 22, color: "info" },
        { id: "child", label: "Child component", x: 64, y: 50, color: "accent" },
        { id: "output", label: "output() / @Output", x: 38, y: 78, color: "success" },
        { id: "model", label: "model() two-way", x: 88, y: 22, color: "warning" },
      ],
      edges: [
        { from: "parent", to: "input", label: "binds", directed: true },
        { from: "input", to: "child", label: "reads", directed: true },
        { from: "child", to: "output", label: "emits", directed: true },
        { from: "output", to: "parent", label: "handles", directed: true },
        { from: "parent", to: "model", label: "[(value)]", directed: true },
        { from: "model", to: "child", label: "writes", directed: true },
      ],
      directed: true,
      weighted: false,
    },
  },
  "ng-template-control-flow": {
    type: "table-visual",
    title: "Structural directives vs built-in blocks",
    data: [
      {
        label: "*ngIf — CommonModule import, ng-template else",
        color: "muted",
        children: [{ label: "Limited narrowing" }],
      },
      {
        label: "@if — no import, @else if and @else",
        color: "primary",
        children: [{ label: "Type narrowing" }],
      },
      {
        label: "*ngFor — trackBy function, no empty block",
        color: "muted",
        children: [{ label: "Index tracking" }],
      },
      {
        label: "@for — required track, @empty, context vars",
        color: "info",
        children: [{ label: "$index, $first" }],
      },
      {
        label: "ngSwitch — container plus case directives",
        color: "muted",
        children: [{ label: "Directive imports" }],
      },
      {
        label: "@switch — @case and @default blocks",
        color: "success",
        children: [{ label: "Compiler native" }],
      },
    ],
  },
  "ng-lifecycle-hooks": {
    type: "flow",
    title: "Component lifecycle order",
    direction: "vertical",
    data: [
      { label: "constructor — DI ready, inputs absent", color: "muted" },
      { label: "ngOnChanges — before init, on input changes", color: "primary" },
      { label: "ngOnInit — once, inputs available", color: "info" },
      { label: "ngDoCheck — every change-detection pass", color: "warning" },
      { label: "ngAfterContentInit — projected content ready", color: "accent" },
      { label: "ngAfterContentChecked — after content check", color: "accent" },
      { label: "ngAfterViewInit — view and children ready", color: "success" },
      { label: "ngAfterViewChecked — after view check", color: "success" },
      { label: "ngOnDestroy — cleanup before removal", color: "muted" },
    ],
  },
  "ng-viewchild-contentchild": {
    type: "hierarchy",
    title: "Query scopes in a component",
    data: [
      {
        label: "Component queries — what each API can see",
        color: "primary",
        children: [
          { label: "viewChild — own template element or component" },
          { label: "contentChild — projected content node" },
          { label: "viewChildren — all matching view nodes" },
          { label: "contentChildren — all projected nodes" },
        ],
      },
    ],
  },
  "ng-content-projection": {
    type: "flow",
    title: "Content projection flow",
    direction: "horizontal",
    data: [
      { label: "Parent template — writes app-card content", color: "primary" },
      { label: "Selectors — attribute and class slots match", color: "info" },
      { label: "ng-content — child positions the nodes", color: "accent" },
      { label: "Parent context — bindings stay with parent", color: "success" },
      { label: "Rendered DOM — child layout plus parent content", color: "warning" },
    ],
  },
  "ng-pipes-pure-impure": {
    type: "table-visual",
    title: "Pure vs impure pipes",
    data: [
      {
        label: "Pure pipe — value or reference change only",
        color: "primary",
        children: [{ label: "Cached and cheap" }],
      },
      {
        label: "Impure pipe — every change-detection cycle",
        color: "warning",
        children: [{ label: "Sees mutations" }],
      },
      {
        label: "Custom pipe — @Pipe plus transform method",
        color: "info",
        children: [{ label: "Standalone import" }],
      },
      {
        label: "AsyncPipe — impure by necessity, owns subscription",
        color: "accent",
        children: [{ label: "Auto unsubscribe" }],
      },
      {
        label: "computed — preferred for derived signal state",
        color: "success",
        children: [{ label: "Memoized" }],
      },
    ],
  },
  "ng-change-detection-strategies": {
    type: "flow",
    title: "One change-detection cycle",
    direction: "vertical",
    data: [
      { label: "Trigger — event, signal write, async task", color: "primary" },
      { label: "Scheduler — zone or zoneless notification", color: "info" },
      { label: "Root check — top-down tree traversal", color: "accent" },
      { label: "Binding compare — value or reference changed", color: "warning" },
      { label: "DOM update — only changed nodes patched", color: "success" },
      { label: "Verify pass — dev-mode checkNoChanges", color: "muted" },
      { label: "Stable — wait for the next trigger", color: "muted" },
    ],
  },
  "ng-zonejs-zoneless": {
    type: "table-visual",
    title: "Zone.js vs zoneless change detection",
    data: [
      {
        label: "Zone.js — patches async APIs, implicit triggers",
        color: "muted",
        children: [{ label: "Larger bundle" }],
      },
      {
        label: "Zoneless — explicit notifications, native stacks",
        color: "primary",
        children: [{ label: "Smaller bundle" }],
      },
      {
        label: "Signal write — schedules change detection",
        color: "success",
        children: [{ label: "Both models" }],
      },
      {
        label: "Plain mutation — zone detects, zoneless needs markForCheck",
        color: "warning",
        children: [{ label: "Migration risk" }],
      },
      {
        label: "SSR and tests — zone stability vs PendingTasks",
        color: "info",
        children: [{ label: "Async tracking" }],
      },
    ],
  },
  "ng-signals-computed-effect": {
    type: "graph",
    title: "Signal dependency graph",
    data: {
      nodes: [
        { id: "first", label: "firstName signal", x: 12, y: 22, color: "primary" },
        { id: "last", label: "lastName signal", x: 12, y: 62, color: "primary" },
        { id: "full", label: "fullName computed", x: 38, y: 42, color: "info" },
        { id: "items", label: "cartItems signal", x: 12, y: 88, color: "primary" },
        { id: "total", label: "total computed", x: 58, y: 78, color: "accent" },
        { id: "storage", label: "storage effect", x: 72, y: 22, color: "warning" },
        { id: "view", label: "template binding", x: 88, y: 58, color: "success" },
      ],
      edges: [
        { from: "first", to: "full", label: "reads", directed: true },
        { from: "last", to: "full", label: "reads", directed: true },
        { from: "items", to: "total", label: "reads", directed: true },
        { from: "full", to: "storage", label: "tracks", directed: true },
        { from: "total", to: "storage", label: "tracks", directed: true },
        { from: "full", to: "view", label: "renders", directed: true },
        { from: "total", to: "view", label: "renders", directed: true },
      ],
      directed: true,
      weighted: false,
    },
  },
  "ng-signal-inputs-queries": {
    type: "hierarchy",
    title: "Signal-based component API",
    data: [
      {
        label: "Component contract — signal APIs",
        color: "primary",
        children: [
          { label: "input() — read-only parent value" },
          { label: "input.required() — enforced binding" },
          { label: "output() — typed event emitter" },
          { label: "model() — writable two-way signal" },
          { label: "viewChild() — reactive template query" },
          { label: "contentChild() — reactive projected query" },
        ],
      },
    ],
  },
  "ng-rxjs-signals-interop": {
    type: "graph",
    title: "RxJS and signal interop boundary",
    data: {
      nodes: [
        { id: "source", label: "Observable source", x: 8, y: 30, color: "warning" },
        { id: "toSignal", label: "toSignal", x: 30, y: 30, color: "primary" },
        { id: "state", label: "Signal state", x: 50, y: 30, color: "info" },
        { id: "computed", label: "computed value", x: 70, y: 12, color: "accent" },
        { id: "view", label: "Template render", x: 90, y: 12, color: "success" },
        { id: "toObs", label: "toObservable", x: 50, y: 72, color: "primary" },
        { id: "pipe", label: "RxJS operators", x: 72, y: 72, color: "warning" },
        { id: "http", label: "HTTP request", x: 90, y: 50, color: "muted" },
      ],
      edges: [
        { from: "source", to: "toSignal", label: "subscribe", directed: true },
        { from: "toSignal", to: "state", label: "latest value", directed: true },
        { from: "state", to: "computed", label: "derive", directed: true },
        { from: "computed", to: "view", label: "render", directed: true },
        { from: "state", to: "toObs", label: "convert", directed: true },
        { from: "toObs", to: "pipe", label: "stream", directed: true },
        { from: "pipe", to: "http", label: "switchMap", directed: true },
        { from: "http", to: "toSignal", label: "response", directed: true },
      ],
      directed: true,
      weighted: false,
    },
  },
  "ng-expression-changed-error": {
    type: "flow",
    title: "How NG0100 is detected",
    direction: "vertical",
    data: [
      { label: "Pass 1 — binding evaluates to A", color: "primary" },
      { label: "Side effect — hook mutates state to B", color: "warning" },
      { label: "Verify pass — dev-mode checkNoChanges", color: "info" },
      { label: "Mismatch — A differs from B, NG0100 thrown", color: "muted" },
      { label: "Fix — derive state or defer DOM work", color: "accent" },
      { label: "Result — stable binding on the next cycle", color: "success" },
    ],
  },
};
