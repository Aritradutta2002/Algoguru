import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "../types";

export const reactSsrRscTopic: InterviewTopic = {
  id: "react-ssr-rsc",
  title: "SSR, Server Components & React 19",
  icon: "🌐",
  questions: [
    {
      id: "react-streaming-selective-hydration",
      question:
        "How do React 18/19 Streaming SSR and Selective Hydration improve TTFB, LCP, and INP?",
      answer: `Traditional SSR forces the server to wait for **every** database query, render the entire page to a single HTML string, ship **all** JavaScript, and hydrate the whole tree before anything becomes interactive. **Streaming SSR** (\`renderToPipeableStream\` / \`renderToReadableStream\`) sends the static shell immediately as chunks via HTTP streaming while slower \`<Suspense>\` sections stream in later, and **Selective Hydration** hydrates components independently—prioritizing whichever \`<Suspense>\` boundary the user clicks first.

## Breaking the three SSR bottlenecks

1. **Slow data doesn't block TTFB:** Put fast header/layout shell outside \`<Suspense>\` and slow comments/recommendations inside \`<Suspense>\`. The browser paints the shell immediately while the server streams \`<template>\` + inline \`<script>\` swaps as slow queries resolve.
2. **Large bundles don't block whole-page hydration:** Combine \`<Suspense>\` with \`React.lazy\`. Even while the heavy comments bundle is still downloading, the header and sidebar hydrate right away.
3. **User clicks steer hydration priority:** If the user clicks an unhydrated sidebar before the main content finishes hydrating, React synchronously prioritizes hydrating that clicked \`<Suspense>\` boundary first and replays the click cleanly.

## Traditional SSR vs Streaming + Selective Hydration

| Stage | Traditional \`renderToString\` | Streaming + Selective Hydration |
| --- | --- | --- |
| TTFB | Blocked by slowest API call | Immediate shell flush |
| JS hydration | All-or-nothing blocking task | Chunked per \`<Suspense>\` boundary |
| Long task INP | High risk of 300ms+ freeze | Yields between Suspense boundaries |
| User click priority | Ignored until full page hydrates | Click prioritizes clicked boundary |

## Common pitfalls

- Wrapping the entire page in one top-level \`<Suspense>\` without granular boundaries around independent slow sections, which reduces streaming back to all-or-nothing SSR.
- Forgetting that SSR streaming still requires HTTP compression/proxies (like Nginx or CDNs) not to buffer the entire response before flushing chunks to the browser.
- Neglecting SEO metadata ordering when streaming; React 19 supports hoisting \`<title>\` and \`<meta>\` tags cleanly inside streaming renders so crawlers still see head tags.

## Interview soundbite

**"Streaming SSR sends the page shell immediately and flushes slow \`<Suspense>\` chunks out-of-order as data resolves, while Selective Hydration yields between boundaries and prioritizes whichever widget the user clicks first."**`,
      code: `import { Suspense, lazy } from "react";

const SlowRecommendations = lazy(() => import("./SlowRecommendations"));

export function ProductPageShell() {
  return (
    <main>
      {/* Streams immediately for fast TTFB and LCP */}
      <header>
        <h1>Noise-Cancelling Headphones</h1>
      </header>

      {/* Independent Suspense boundary streams in and hydrates selectively */}
      <Suspense fallback={<p>Loading personalized picks...</p>}>
        <SlowRecommendations />
      </Suspense>
    </main>
  );
}`,
      codeLanguage: "tsx",
      explanation:
        "Streaming SSR flushes HTML shells immediately and streams Suspense fallbacks out-of-order, while Selective Hydration prioritizes user-interacted boundaries without blocking the main thread.",
      followUpQuestions: [
        "How does Selective Hydration know what the user clicked before JavaScript finished hydrating?",
        "Why doesn't Streaming SSR improve performance if you wrap the entire app in one Suspense boundary?",
        "How do Server Components further reduce the JavaScript shipped during Streaming SSR?",
      ],
    },
    {
      id: "react-server-components-vs-ssr",
      question:
        "What is the difference between React Server Components (RSC) and traditional SSR, and when should you use 'use client'?",
      answer: `**SSR** renders Client Components into HTML on the server for fast first paint, then **still ships all component JavaScript to the browser** to hydrate and attach event handlers. **React Server Components (RSC)** execute **exclusively on the server**, stream a serialized UI payload (the RSC wire format) to the client, and ship **zero component or dependency JavaScript** (such as markdown parsers or database SDKs) to the browser bundle.

## Complementary, not competing

In frameworks like Next.js App Router, **SSR and RSC work together**: the server executes Server Components (async \`fetch\`, direct DB/filesystem reads) and passes their rendered output + Client Component placeholders through SSR to emit initial HTML, while keeping Server Component code completely out of client JS bundles.

## Server vs Client Components boundary rules

| Capability | Server Component (default) | Client Component (\`'use client'\`) |
| --- | --- | --- |
| Runs on | Server only (build or request time) | Server (SSR initial HTML) + Browser (hydration) |
| Bundle size impact | **0 KB** JS shipped to browser | Included in client JS bundle |
| Direct DB / secrets / \`fs\` | Allowed safely | Forbidden |
| \`useState\`, \`useEffect\`, \`onClick\` | Not allowed | Allowed |
| Importing children | Can import & render Client Components | Cannot directly import Server Components (pass via \`children\`!) |

## The \`children\` composition pattern

A Client Component (like a \`<SidebarDrawer>\` with open/close \`useState\`) cannot \`import\` a Server Component directly because \`'use client'\` marks a bundler boundary pulling everything imported into the client graph. Instead, render the Server Component in a parent Server Component and pass it into \`<SidebarDrawer>{serverContent}</SidebarDrawer>\` as \`children\`.

## Common pitfalls

- Slapping \`'use client'\` at the top of a root layout or page just to add one interactive button, pulling entire data-fetching or formatting libraries into the browser bundle.
- Passing non-serializable values (functions, class instances, \`Date\` objects) from a Server Component as props to a Client Component.
- Assuming Client Components *only* run in the browser; in SSR frameworks they still pre-render on the server first, so guard \`window\`/\`document\` access inside \`useEffect\`.

## Interview soundbite

**"SSR pre-renders HTML but still sends component JS for hydration; Server Components run only on the server with zero client JS cost—use \`'use client'\` only at the smallest interactive leaves and pass Server UI inside via \`children\`."**`,
      code: `// Server Component (zero client JS shipped for marked / sanitize libraries)
import { ClientAccordion } from "./ClientAccordion";
import { db } from "./db";

export async function ProductSpecsSection({ productId }: { productId: string }) {
  const specs = await db.specs.findMany({ where: { productId } });

  return (
    <section>
      <h2>Specifications</h2>
      {/* Pass server-rendered JSX into a Client Component via children */}
      <ClientAccordion title="Technical details">
        <ul>
          {specs.map((item) => (
            <li key={item.id}>{item.label}: {item.value}</li>
          ))}
        </ul>
      </ClientAccordion>
    </section>
  );
}`,
      codeLanguage: "tsx",
      explanation:
        "Server Components execute strictly on the server with zero browser JS bundle impact, complementing SSR and Client Components via serializable props and children composition.",
      followUpQuestions: [
        "How can a Client Component render a Server Component inside it without bundling server code?",
        "Do Client Components marked with 'use client' still run on the server during SSR?",
        "What types of props are allowed across the Server-to-Client serialization boundary?",
      ],
    },
    {
      id: "react-hydration-mismatches",
      question:
        "What causes React SSR hydration mismatches, and how do you prevent or fix them cleanly?",
      answer: `A **hydration mismatch** occurs when the HTML generated on the server differs from the DOM tree React produces during the first client render pass. Because React expects identical markup to attach event listeners onto existing DOM nodes, any structural or text divergence triggers a hydration warning, forces React to discard server HTML and re-render from scratch, and degrades **CLS** and **INP**.

## Top causes of hydration mismatches

1. **Non-deterministic values during render:** calling \`Date.now()\`, \`Math.random()\`, or \`new Date().toLocaleTimeString()\` (different server vs user timezone/clock).
2. **Browser-only branching in render:** checking \`typeof window !== "undefined"\`, reading \`localStorage\`, or inspecting \`window.innerWidth\` directly during the initial render pass.
3. **Invalid HTML nesting:** e.g. \`<p><div>...</div></p>\` or missing \`<tbody>\` inside \`<table>\`. Browsers automatically repair malformed HTML when parsing the server response, so the DOM React inspects no longer matches its virtual tree.
4. **Browser extensions:** password managers or ad blockers injecting DOM nodes before React hydrates (one reason React 19 improved mismatch diffs and extension tolerance).

## Clean fixes compared

| Scenario | Wrong approach | Right approach |
| --- | --- | --- |
| User theme / localStorage | Branch \`typeof window\` during render | Read in \`useEffect\` or set class via blocking \`<head>\` script |
| Relative / local timestamps | \`new Date().toLocaleString()\` in render | Pass fixed UTC timestamp or format post-mount / use \`suppressHydrationWarning\` on leaf text |
| Client-only widget (canvas/chart) | Render \`null\` via \`typeof window\` | Two-pass \`mounted\` state in \`useEffect\` or dynamic import with \`ssr: false\` |
| Responsive layout | Render mobile vs desktop markup via \`innerWidth\` | Use CSS media queries or \`useSyncExternalStore\` with consistent server snapshot |

## Common pitfalls

- Putting \`suppressHydrationWarning\` on large container \`<div>\`s instead of fixing structural bugs; \`suppressHydrationWarning\` only suppresses warnings **one level deep** on leaf text/attributes.
- Passing \`typeof window !== 'undefined'\` in initial JSX—server renders \`false\`, client's very first hydration pass evaluates \`true\`, guaranteeing a mismatch!

## Interview soundbite

**"Hydration requires server HTML and the client's first render pass to match identically; keep render deterministic, validate HTML nesting, and defer browser-only state like \`localStorage\` or \`innerWidth\` to \`useEffect\` or \`useSyncExternalStore\`."**`,
      code: `import { useEffect, useState } from "react";

export function LocalTimestamp({ isoDate }: { isoDate: string }) {
  const [formatted, setFormatted] = useState<string | null>(null);

  // First client render matches server ("UTC fallback"), then updates post-hydration
  useEffect(() => {
    setFormatted(new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(isoDate)));
  }, [isoDate]);

  return (
    <time dateTime={isoDate} suppressHydrationWarning>
      {formatted ?? isoDate.slice(0, 10)}
    </time>
  );
}`,
      codeLanguage: "tsx",
      explanation:
        "Hydration mismatches arise from non-deterministic values, browser-only render branches, or invalid HTML nesting; keep the first client render identical to server HTML.",
      followUpQuestions: [
        "Why does branching on `typeof window !== 'undefined'` inside render guarantee a hydration mismatch?",
        "What does suppressHydrationWarning actually cover and what does it ignore?",
        "How can invalid HTML like a <div> inside a <p> cause a hydration error?",
      ],
    },
    {
      id: "react-server-actions-use-hook",
      question:
        "How do React 19's use() hook, useActionState, and Server Actions simplify async data reading and form mutations?",
      answer: `React 19 introduces first-class primitives for async UI flows: **\`use(resource)\`** unwraps a \`Promise\` (integrating with \`<Suspense>\` and \`<ErrorBoundary>\`) or a \`Context\` **conditionally** inside loops and \`if\` blocks; **\`useActionState\`** wraps an async form/transition action to manage pending state, previous state, and errors automatically; and **Server Actions** (\`'use server'\`) expose type-safe RPC endpoints directly to \`<form action={...}>\` with progressive enhancement even before client JS loads.

## What makes \`use()\` special compared to hooks

Unlike \`useContext\` or \`useEffect\`, \`use()\` is not bound by the top-level Rules of Hooks call-order constraint for conditionals—you can call \`if (isExpanded) { const data = use(detailsPromise); }\`. When passed a Promise, \`use()\` suspends the component until the Promise resolves (showing the nearest \`<Suspense fallback>\`) or throws to the nearest \`<ErrorBoundary>\` on rejection. Crucially, create/cache the Promise **outside** the component render (in a Server Component, router loader, or cache) so a new Promise isn't recreated on every render!

## React 19 async primitives at a glance

| Primitive | Purpose | Key rule / benefit |
| --- | --- | --- |
| \`use(promise)\` | Reads async value inside render + Suspense | Pass stable/cached Promise; never \`fetch()\` inline in client render |
| \`use(Context)\` | Conditional context read after early returns | Replaces boilerplate splitting into sub-components |
| \`useActionState(fn, init)\` | Tracks \`[state, formAction, isPending]\` | Automates form loading/error state + progressive enhancement |
| \`useFormStatus()\` | Reads parent \`<form>\` pending status | Must be called inside a **child** component rendered under \`<form>\` |
| \`useOptimistic\` | Instant temporary UI during pending action | Auto-reverts cleanly when action completes or fails |

## Common pitfalls

- Creating a fresh Promise inside a Client Component body and passing it to \`use(fetch(...))\`, causing an infinite suspend loop.
- Calling \`useFormStatus()\` in the **same** component that renders the \`<form>\` tag—it only tracks a *parent* \`<form>\`, so extract a child \`<SubmitButton />\`.
- Treating Server Actions as unauthenticated internal functions; every \`'use server'\` function is a public HTTP POST endpoint and **must** verify auth, authorization, and Zod validation on the server.

## Interview soundbite

**"React 19 pairs \`use(promise)\` for conditional Suspense-integrated reads with \`useActionState\`, \`useOptimistic\`, and \`'use server'\` actions—always caching promises outside render and validating every Server Action on the server."**`,
      code: `"use client";

import { Suspense, use, useActionState } from "react";
import { useFormStatus } from "react-dom";

function SubmitButton() {
  // Must live inside a child of <form>, not the component rendering <form>
  const { pending } = useFormStatus();
  return <button disabled={pending}>{pending ? "Saving..." : "Save comment"}</button>;
}

function CommentsList({ commentsPromise }: { commentsPromise: Promise<string[]> }) {
  const comments = use(commentsPromise);
  return <ul>{comments.map((c, i) => <li key={i}>{c}</li>)}</ul>;
}

export function CommentBox({
  commentsPromise,
  postAction,
}: {
  commentsPromise: Promise<string[]>;
  postAction: (prev: string | null, fd: FormData) => Promise<string | null>;
}) {
  const [error, formAction] = useActionState(postAction, null);

  return (
    <div>
      <form action={formAction}>
        <input name="body" required />
        <SubmitButton />
        {error && <p role="alert">{error}</p>}
      </form>
      <Suspense fallback={<p>Loading comments...</p>}>
        <CommentsList commentsPromise={commentsPromise} />
      </Suspense>
    </div>
  );
}`,
      codeLanguage: "tsx",
      explanation:
        "React 19's use(), useActionState, useFormStatus, and Server Actions unify Suspense reads and form mutations while requiring cached promises and strict server-side auth validation.",
      followUpQuestions: [
        "Why does calling use(fetch('/api')) directly inside a Client Component cause an infinite loop?",
        "Why must useFormStatus() be called inside a child component of <form>?",
        "What security checks does every 'use server' Server Action require?",
      ],
    },
    {
      id: "react-compiler-memoization",
      question:
        "How does the React Compiler automate memoization, and what rules must your code follow for it to optimize components safely?",
      answer: `The **React Compiler** is a build-time Babel/SWC transform that analyzes component and hook code statically using React's rules and automatically inserts fine-grained value and JSX memoization—eliminating the need for most manual \`useMemo\`, \`useCallback\`, and \`React.memo\` wrappers. Instead of memoizing entire component calls coarsely, the compiler memoizes individual expressions and returned JSX subtrees based on reactive dependencies.

## Coarse manual memoization vs compiler fine-grained caching

Manually wrapping a component in \`React.memo\` plus \`useCallback\` and \`useMemo\` is verbose and fragile: a single forgotten inline object (\`style={{ gap: 8 }}\`) silently invalidates child memoization. The React Compiler builds a control-flow and reactivity graph at build time, caches expressions into an internal \`useMemoCache\` slot array (\`c = _c(N)\`), and skips recreating objects, callbacks, and JSX elements when their specific input dependencies haven't changed.

## Rules of React the Compiler depends on

| Rule | Why the compiler needs it | Failure mode |
| --- | --- | --- |
| **Idempotent, pure render** | Safe to skip or cache results | Side effects in render get skipped unpredictably |
| **Immutable props & state** | Relies on reference equality checks | Mutating \`items.push(x)\` causes stale cached UI |
| **Hooks called unconditionally** | Maps cache slots deterministically | Compiler skips optimizing violating components |
| **Never read/write \`ref.current\` in render** | Refs are mutable escape hatches | Compiler bails out on that component |

## When manual \`useMemo\` / \`useCallback\` may still appear

Even with React Compiler enabled, \`useMemo\` and \`useCallback\` remain completely supported as explicit hints when you rely on guaranteed identity stability for an external non-React library, or while migrating older impure files where the compiler intentionally bails out (reported by \`eslint-plugin-react-compiler\`).

## Common pitfalls

- Mutating props or state arrays in place (\`arr.sort()\`, \`obj.flag = true\`)—breaks both React Compiler caching and standard React rendering.
- Enabling the compiler without running its ESLint rules to catch impurity bailouts.
- Assuming the compiler eliminates the need for architectural performance fixes like virtualization or state colocation.

## Interview soundbite

**"The React Compiler automatically memoizes individual values and JSX subtrees at build time when your components obey the Rules of React—pure renders, immutable props/state, and no render-time ref reads/writes."**`,
      code: `// Written cleanly without manual useMemo / useCallback / React.memo:
type Item = { id: string; name: string; active: boolean };

export function ActiveItemsPanel({
  items,
  onSelect,
}: {
  items: Item[];
  onSelect: (id: string) => void;
}) {
  // Immutable derivation: React Compiler automatically caches this when \`items\` is unchanged
  const activeItems = items.filter((item) => item.active);

  // JSX element subtree is also cached by the compiler when \`activeItems\` & \`onSelect\` match
  return (
    <ul>
      {activeItems.map((item) => (
        <li key={item.id}>
          <button onClick={() => onSelect(item.id)}>{item.name}</button>
        </li>
      ))}
    </ul>
  );
}`,
      codeLanguage: "tsx",
      explanation:
        "React Compiler inserts fine-grained build-time memoization for values and JSX when components stay pure, immutable, and compliant with the Rules of React.",
      followUpQuestions: [
        "How does React Compiler memoization differ from wrapping a component in React.memo?",
        "What causes React Compiler to skip optimizing a component?",
        "Why do architectural choices like virtualization and state colocation still matter with React Compiler?",
      ],
    },
  ],
};

export const reactSsrRscMeta: Record<string, FrontendQuestionMeta> = {
  "react-streaming-selective-hydration": {
    slug: "streaming-ssr-and-selective-hydration",
    difficulty: "hard",
    priority: "very-high",
    tags: ["react", "ssr", "streaming", "suspense", "hydration"],
    relatedQuestionIds: [
      "react-server-components-vs-ssr",
      "react-suspense-lazy-error-boundaries",
      "react-hydration-mismatches",
    ],
    estimatedReadMinutes: 6,
    frontendVersions: ["React 18", "React 19"],
  },
  "react-server-components-vs-ssr": {
    slug: "react-server-components-vs-ssr",
    difficulty: "hard",
    priority: "very-high",
    tags: ["react", "rsc", "ssr", "use-client", "architecture"],
    relatedQuestionIds: [
      "react-streaming-selective-hydration",
      "react-server-actions-use-hook",
      "react-hydration-mismatches",
    ],
    estimatedReadMinutes: 6,
    frontendVersions: ["React 19", "Next.js App Router"],
  },
  "react-hydration-mismatches": {
    slug: "preventing-react-ssr-hydration-mismatches",
    difficulty: "medium",
    priority: "high",
    tags: ["react", "ssr", "hydration", "debugging"],
    relatedQuestionIds: [
      "react-streaming-selective-hydration",
      "react-useid-usesyncexternalstore",
      "react-server-components-vs-ssr",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["React 18", "React 19"],
  },
  "react-server-actions-use-hook": {
    slug: "react-19-use-hook-useactionstate-server-actions",
    difficulty: "medium",
    priority: "very-high",
    tags: ["react", "react-19", "use-hook", "server-actions", "forms"],
    relatedQuestionIds: [
      "react-forms-actions-optimistic",
      "react-server-components-vs-ssr",
      "react-suspense-lazy-error-boundaries",
    ],
    estimatedReadMinutes: 6,
    frontendVersions: ["React 19", "Next.js App Router"],
  },
  "react-compiler-memoization": {
    slug: "react-compiler-automatic-memoization",
    difficulty: "medium",
    priority: "high",
    tags: ["react", "react-compiler", "memoization", "performance"],
    relatedQuestionIds: [
      "react-usememo-usecallback",
      "react-render-vs-commit",
      "react-profiling-code-splitting",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["React 19", "React Compiler"],
  },
};

export const reactSsrRscVisualizations: Record<string, Diagram> = {
  "react-streaming-selective-hydration": {
    type: "flow",
    title: "Streaming SSR & Click-Prioritized Selective Hydration",
    direction: "horizontal",
    data: [
      { label: "1. Immediate Shell\nHeader & layout stream", color: "primary" },
      { label: "2. Early Paint\nSuspense fallback visible", color: "info" },
      { label: "3. Out-of-Order Flush\nSlow data HTML + script", color: "accent" },
      { label: "4. Selective Hydration\nClicked widget hydrates first", color: "success" },
    ],
  },
  "react-server-components-vs-ssr": {
    type: "table-visual",
    title: "Server Components vs Traditional SSR vs Client",
    data: [
      {
        label: "Server Component (RSC)",
        color: "success",
        children: [
          { label: "Runs only on server (DB / secrets safe)" },
          { label: "0 KB component JS sent to browser" },
        ],
      },
      {
        label: "Client Component + SSR",
        color: "primary",
        children: [
          { label: "Pre-rendered on server for fast HTML" },
          { label: "Bundled & hydrated in browser for interactivity" },
        ],
      },
      {
        label: "Composition Boundary",
        color: "accent",
        children: [
          { label: "Keep 'use client' at interactive leaves" },
          { label: "Pass Server UI inside via children prop" },
        ],
      },
    ],
  },
  "react-hydration-mismatches": {
    type: "flow",
    title: "Hydration Match vs Mismatch Recovery",
    direction: "horizontal",
    data: [
      { label: "Server HTML\nDeterministic initial markup", color: "primary" },
      { label: "Client Pass #1\nMust match server DOM", color: "info" },
      { label: "Mismatch?\nDate.now() / typeof window", color: "warning" },
      { label: "Post-Mount Effect\nSafe browser-only updates", color: "success" },
    ],
  },
  "react-server-actions-use-hook": {
    type: "layers",
    title: "React 19 Async Primitives Stack",
    data: [
      {
        label: "Reads — use(cachedPromise) suspends to <Suspense> & <ErrorBoundary>",
        color: "info",
      },
      {
        label: "Mutations — <form action={formAction}> + useActionState + useFormStatus",
        color: "primary",
      },
      {
        label: "Optimistic & Server — useOptimistic + validated 'use server' actions",
        color: "success",
      },
    ],
  },
  "react-compiler-memoization": {
    type: "flow",
    title: "React Compiler Build-Time Caching",
    direction: "horizontal",
    data: [
      { label: "Source Component\nPure & immutable React code", color: "primary" },
      { label: "Static Analysis\nTracks reactive dependencies", color: "info" },
      { label: "Auto Memo Slots\nCaches values & JSX subtrees", color: "accent" },
      { label: "Skipped Work\nUnchanged props reuse output", color: "success" },
    ],
  },
};
