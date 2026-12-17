import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "../types";

export const reactFiberPerformanceTopic: InterviewTopic = {
  id: "react-fiber-performance",
  title: "Fiber, Concurrency & Performance",
  icon: "⚙️",
  questions: [
    {
      id: "react-fiber-architecture",
      question:
        "What is React Fiber, why did React replace the old Stack reconciler, and how do double buffering and work lanes work?",
      answer: `**React Fiber** is React's internal reconciliation architecture where every element in the component tree corresponds to a lightweight JavaScript object (a **Fiber node**) linked via \`child\`, \`sibling\`, and \`return\` pointers instead of the browser call stack. Unlike the synchronous Stack reconciler—which locked the main thread until an entire tree finished diffing—Fiber breaks rendering into small units of work scheduled by priority **Lanes**, enabling React to pause, yield to urgent input, abort stale renders, and swap trees atomically via **double buffering**.

## Stack reconciler vs Fiber linked list

In React 15's Stack reconciler, rendering walked the component tree recursively using JavaScript function calls. Once started, React could not pause halfway through a 5,000-node tree to process a keystroke or CSS animation frame, causing visible frame drops and sluggish INP. Fiber represents each component instance as a mutable heap record holding \`type\`, \`key\`, \`memoizedState\` (the linked list of hooks), \`lanes\`, \`flags\`, and \`alternate\`. Because traversal is an iterative loop over pointers (\`child\` → \`sibling\` → \`return\`), React can check \`shouldYield()\` after any node and resume later.

## Double buffering: \`current\` vs \`workInProgress\`

| Fiber tree | Role | When swapped |
| --- | --- | --- |
| \`current\` | Matches what is currently visible on screen | Never mutated mid-render |
| \`workInProgress\` | Draft tree built during the Render phase | Linked via \`.alternate\` pointers |
| **Root pointer swap** | \`root.current = finishedWork\` | Single atomic step during Commit |

## Priority Lanes

React assigns bitmask **Lanes** to updates so urgent interactions (clicks, typing via \`SyncLane\`) preempt background transitions (\`TransitionLane\`). If a user types while a heavy filtered list transition is halfway rendered, React discards the stale \`workInProgress\` transition work, commits the urgent input immediately, and restarts the transition cleanly from the latest state.

## Common pitfalls

- Confusing Fiber nodes with real DOM nodes—Fibers are JS objects pointing to DOM nodes (\`stateNode\`) for host components.
- Thinking Fiber makes JavaScript multi-threaded; Fiber is **cooperative concurrency on one main thread**, yielding between work units.
- Assuming concurrent rendering runs automatically everywhere; only updates marked with \`startTransition\` or \`useDeferredValue\` opt into interruptible background lanes.

## Interview soundbite

**"Fiber replaces recursive stack diffing with a doubly-linked node tree, double buffering (\`current\` vs \`workInProgress\`), and priority Lanes so React can pause low-priority renders for urgent user input."**`,
      code: `// Conceptual Fiber node shape + work loop intuition
type Lane = number;

interface FiberNode {
  tag: "FunctionComponent" | "HostComponent";
  type: unknown;
  key: string | null;
  stateNode: Element | null;
  child: FiberNode | null;
  sibling: FiberNode | null;
  return: FiberNode | null;
  alternate: FiberNode | null; // Links current <-> workInProgress
  lanes: Lane;
  flags: number; // Placement | Update | Deletion
}

// Iterative traversal lets React yield between nodes without losing stack state
function workLoopConcurrent(nextUnitOfWork: FiberNode | null, shouldYield: () => boolean) {
  let unit = nextUnitOfWork;
  while (unit !== null && !shouldYield()) {
    unit = performUnitOfWork(unit);
  }
  return unit; // Saved cleanly if browser needs to paint a frame
}

function performUnitOfWork(fiber: FiberNode): FiberNode | null {
  if (fiber.child) return fiber.child;
  let current: FiberNode | null = fiber;
  while (current) {
    if (current.sibling) return current.sibling;
    current = current.return;
  }
  return null;
}`,
      codeLanguage: "typescript",
      explanation:
        "React Fiber models the UI tree as a resumable linked graph with double buffering and priority Lanes, enabling interruptible rendering on the single JS main thread.",
      followUpQuestions: [
        "Does React Fiber use Web Workers or multiple CPU threads?",
        "How does Fiber know where to resume if it yields in the middle of rendering a deep tree?",
        "How are hooks stored inside a component's Fiber node?",
      ],
    },
    {
      id: "react-batching-concurrent-priorities",
      question:
        "How does automatic batching work in React 18/19, what does flushSync do, and how are update priorities scheduled?",
      answer: `**Automatic batching** groups multiple \`setState\` calls made within the same tick—across React event handlers, \`setTimeout\`, native event listeners, and \`Promise\` callbacks—into a single re-render instead of rendering once per call. In React 17, batching only applied inside synchronous React synthetic events; React 18+ batches all updates by default via \`createRoot\`. When you genuinely need the DOM updated synchronously right away (such as measuring scroll height before animating), wrap the update in \`flushSync()\`.

## React 17 vs React 18+ batching

In React 17, calling \`setLoading(false); setItems(data);\` inside a \`fetch().then(...)\` triggered **two** complete render + commit passes. With \`createRoot\` in React 18+, React flushes queued updates at the end of a microtask/macrotask boundary, so both state updates coalesce into one render. Note that if you have two updates separated by an \`await\`, each \`await\` resumes in a separate microtask, so updates before an \`await\` batch together and updates after the \`await\` batch together in a second render.

## Output-prediction walkthrough

Suppose a click handler runs \`setCount(c => c + 1); setCount(c => c + 1); console.log(count);\`: React batches both functional updaters into one render that increments \`count\` by \`2\`, while \`console.log(count)\` still prints the **old** snapshot because \`const count\` belongs to the current render closure. Calling \`flushSync(() => setCount(c => c + 1))\` forces React to flush the DOM synchronously right away—useful only when the next line reads \`element.scrollHeight\` or moves DOM focus to a newly rendered node.

## Scheduling priorities and \`flushSync\`

| Mechanism | Lane / behavior | Use case |
| --- | --- | --- |
| Multiple \`setState\` in async callback | Batched into 1 render automatically | API responses, timers, WebSocket messages |
| \`startTransition(() => setFilter(q))\` | Interruptible \`TransitionLane\` | Heavy tab/filter updates while input stays snappy |
| \`flushSync(() => setOpen(true))\` | Forces immediate synchronous DOM commit | Reading \`scrollHeight\` / moving focus right after state change |

## Common pitfalls

- Calling \`flushSync()\` inside \`useEffect\` or lifecycle methods casually—it defeats batching, hurts INP, and warns if called while rendering.
- Expecting \`state\` variables to mutate synchronously after \`setState\` inside a batched handler; the variable updates on the next render, not on the next line of code.
- Using legacy \`ReactDOM.render\` instead of \`createRoot\`, which silently disables React 18 automatic batching and concurrent features.

## Interview soundbite

**"React 18+ with \`createRoot\` batches all state updates—even inside Promises and \`setTimeout\`—into one render, while \`startTransition\` lowers priority and \`flushSync\` opts out when immediate DOM reads are required."**`,
      code: `import { useRef, useState } from "react";
import { flushSync } from "react-dom";

export function ChatFeed() {
  const [messages, setMessages] = useState<string[]>([]);
  const [unread, setUnread] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const loadOlder = async () => {
    const batch = await Promise.resolve(["Hello", "Welcome"]);
    // Automatically batched in React 18+: produces ONE render
    setMessages((prev) => [...prev, ...batch]);
    setUnread(0);
  };

  const appendAndScroll = (text: string) => {
    // Force DOM commit synchronously so scrollTop sees the newly added <li>
    flushSync(() => {
      setMessages((prev) => [...prev, text]);
    });
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  };

  return (
    <div>
      <button onClick={loadOlder}>Load ({unread} unread)</button>
      <button onClick={() => appendAndScroll("Ping")}>Send</button>
      <ul ref={listRef}>
        {messages.map((m, idx) => (
          <li key={idx}>{m}</li>
        ))}
      </ul>
    </div>
  );
}`,
      codeLanguage: "tsx",
      explanation:
        "createRoot automatically batches state updates across async boundaries into a single render, while flushSync forces an immediate synchronous commit when DOM measurements cannot wait.",
      followUpQuestions: [
        "Why did React 17 fail to batch setState calls inside setTimeout or fetch().then()?",
        "What happens if you call flushSync inside a component render body?",
        "How does batching interact with functional updaters like setCount(c => c + 1)?",
      ],
    },
    {
      id: "react-concurrent-transitions",
      question:
        "How do useTransition, startTransition, and useDeferredValue differ from debouncing for keeping UIs responsive?",
      answer: `\`useTransition\` and \`useDeferredValue\` mark expensive UI updates (like filtering 10,000 rows or switching heavy charts) as **non-urgent, interruptible transitions**, allowing urgent updates like typing into an input to stay at 60fps without artificial timers. Unlike **debouncing**, which delays starting work until the user pauses typing for e.g. 300ms, transitions start immediately on fast devices and yield mid-render on slow devices whenever new keystrokes arrive.

## \`useTransition\` vs \`useDeferredValue\`

| Tool | What you control | Pending indicator | Best fit |
| --- | --- | --- | --- |
| \`useTransition\` | Wraps the \`setState\` call (\`startTransition\`) | Built-in \`isPending\` boolean | You own the state setter (tabs, search filter, React 19 async actions) |
| \`useDeferredValue\` | Wraps a received \`value\` prop/state | Compare \`value !== deferredValue\` | You receive a prop from a parent/library (no setter access) |
| **Debounce (\`setTimeout\`)** | Delays invoking handler or network request | Custom loading state | Reducing **backend API calls** over the network |

In React 19, \`startTransition\` also supports **async functions** (often called Actions): React keeps \`isPending\` true while the \`await\` runs and commits any follow-up state updates cleanly. Note that \`useDeferredValue\` only prevents wasted work inside expensive child components if the child is wrapped in \`React.memo\` (or memoized with React Compiler), otherwise the parent re-render still re-runs the child synchronously.

## Why transitions feel faster than debouncing

With a 300ms debounce, even a user on a fast M-series laptop waits 300ms of dead silence before the filter list updates. With \`useTransition\` or \`useDeferredValue\`, React starts rendering the filtered list immediately in the background—completing in 5ms on fast machines with zero artificial delay, while yielding mid-render on slower mobile CPUs whenever the next keystroke arrives so typing never drops frames.

## Common pitfalls

- Wrapping a controlled \`<input value={query}>\` update itself inside \`startTransition\`, which causes dropped or lagged typing feedback! Always update the input state urgently and defer the derived results state.
- Expecting \`useTransition\` to debounce HTTP requests automatically—for network throttling, still debounce or cancel with \`AbortController\`.
- Using \`useDeferredValue(query)\` without \`React.memo\` on the heavy \`ResultsList\`, causing the heavy list to re-render synchronously anyway on every keystroke.

## Interview soundbite

**"Transitions keep urgent typing responsive by making heavy renders interruptible rather than adding artificial timer delays like debounce—use \`useTransition\` around state setters, \`useDeferredValue\` around derived props, and real debouncing for network requests."**`,
      code: `import { memo, useDeferredValue, useMemo, useState, useTransition } from "react";

const HeavyResults = memo(function HeavyResults({ query }: { query: string }) {
  const rows = useMemo(
    () => Array.from({ length: 2000 }, (_, i) => \`Item \${i}: \${query}\`),
    [query]
  );
  return <ul>{rows.slice(0, 50).map((r) => <li key={r}>{r}</li>)}</ul>;
});

export function SearchPanel() {
  const [text, setText] = useState("");
  const [tab, setTab] = useState<"all" | "archived">("all");
  const [isPending, startTransition] = useTransition();
  const deferredText = useDeferredValue(text);

  return (
    <div>
      {/* Urgent update stays instant */}
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <button onClick={() => startTransition(() => setTab("archived"))}>
        {isPending ? "Switching..." : \`Tab: \${tab}\`}
      </button>
      <div style={{ opacity: text !== deferredText ? 0.6 : 1 }}>
        <HeavyResults query={deferredText} />
      </div>
    </div>
  );
}`,
      codeLanguage: "tsx",
      explanation:
        "useTransition and useDeferredValue prioritize urgent input over heavy renders via interruptible Fiber lanes, avoiding fixed debounce delays on fast devices.",
      followUpQuestions: [
        "Why should you never wrap a controlled input's value setter inside startTransition?",
        "Why does useDeferredValue usually need React.memo on the heavy child component?",
        "When is debouncing still necessary alongside or instead of useTransition?",
      ],
    },
    {
      id: "react-context-rerenders",
      question:
        "Why can React Context cause unnecessary re-renders across large trees, and how do you optimize Context performance?",
      answer: `Whenever a \`Context.Provider\`'s \`value\` reference changes (checked by \`Object.is\`), **every component calling \`useContext(Ctx)\` re-renders**, bypassing \`React.memo\` boundaries above it—even if that consumer only reads one unchanged field out of a big context object. Passing an inline object like \`value={{ user, setUser }}\` creates a fresh object reference every time the provider parent renders, triggering tree-wide re-renders.

## Five battle-tested ways to keep Context fast

| Technique | Why it works | Trade-off |
| --- | --- | --- |
| **1. Split read & dispatch contexts** | Dispatch/actions never change; readers only update on state change | Two providers to compose |
| **2. Split domains** | Separate \`AuthContext\`, \`ThemeContext\`, \`ToastContext\` | Avoids unrelated churn |
| **3. Memoize provider \`value\`** | \`useMemo(() => ({ state, login }), [state])\` preserves identity | Must keep deps clean |
| **4. Composition (\`children\` prop)** | Move provider wrapper above static \`children\` so wrapper re-renders don't re-render children | Works best for layout shells |
| **5. External store (\`useSyncExternalStore\` / Zustand)** | Fine-grained selectors subscribe only to selected slices | Extra library/store setup |

## Why \`children\` prevents cascading renders

If \`<ThemeWrapper>{children}</ThemeWrapper>\` updates \`theme\` state, \`ThemeWrapper\` re-renders, **not** the \`children\` prop passed from its parent, because the \`children\` React element keeps the exact same object reference. Only consumers inside \`children\` that call \`useContext(ThemeContext)\` re-render, leaving intermediate subtrees untouched. Combining this \`children\` pattern with separate \`StateContext\` and \`DispatchContext\` providers ensures action-only buttons never re-render when user data changes.

## Common pitfalls

- Putting high-frequency mutable state (mouse coordinates, scroll position, every keystroke) into a root Context shared by dozens of components.
- Forgetting \`useMemo\` on \`value={{ user, logout }}\`, making every consumer re-render whenever the App root renders for any reason, including unrelated parent state updates.
- Assuming \`React.memo\` on a component protects it from \`useContext\` updates inside itself (it only blocks parent-prop re-renders; context subscriptions trigger re-renders directly inside the subscribing component regardless of \`React.memo\` on its ancestors).

## Interview soundbite

**"Context re-renders every \`useContext\` consumer whenever the provider's \`value\` identity changes; prevent cascades by memoizing values, splitting state from dispatch contexts, passing \`children\`, or using selector-based stores for high-frequency state."**`,
      code: `import { createContext, useContext, useMemo, useReducer, type ReactNode } from "react";

type AuthState = { user: string | null };
type AuthAction = { type: "LOGIN"; user: string } | { type: "LOGOUT" };

const AuthStateContext = createContext<AuthState | null>(null);
const AuthDispatchContext = createContext<React.Dispatch<AuthAction> | null>(null);

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "LOGIN": return { user: action.user };
    case "LOGOUT": return { user: null };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, { user: null });
  const memoizedState = useMemo(() => state, [state]);

  return (
    <AuthDispatchContext.Provider value={dispatch}>
      <AuthStateContext.Provider value={memoizedState}>
        {children}
      </AuthStateContext.Provider>
    </AuthDispatchContext.Provider>
  );
}

// Action-only buttons never re-render when user state changes
export function LogoutButton() {
  const dispatch = useContext(AuthDispatchContext)!;
  return <button onClick={() => dispatch({ type: "LOGOUT" })}>Sign out</button>;
}`,
      codeLanguage: "tsx",
      explanation:
        "Splitting state and dispatch contexts, memoizing provider values, and lifting static children prevent unnecessary subtree re-renders when context state changes.",
      followUpQuestions: [
        "Why doesn't React.memo stop a component from re-rendering when a Context it consumes updates?",
        "How does Zustand or Redux avoid the Context selector re-render problem?",
        "Why does passing {children} to a stateful provider component prevent non-consuming children from re-rendering?",
      ],
    },
    {
      id: "react-suspense-lazy-error-boundaries",
      question:
        "How do Suspense, React.lazy, and Error Boundaries work together to orchestrate loading and failure states?",
      answer: `**\`React.lazy\`** splits a component into an on-demand dynamic \`import()\` chunk; **\`<Suspense fallback={...}>\`** declaratively catches pending async boundaries (lazy code chunks, Suspense-enabled data reads, React 19 \`use()\`) and shows a fallback UI until all children resolve; and **Error Boundaries** catch synchronous render errors, lifecycle crashes, and rejected lazy/async throws so a single failing widget doesn't crash the entire page.

## How Suspense and Error Boundaries compose

Think of \`<ErrorBoundary>\` and \`<Suspense>\` like \`try/catch\` + async loading boundaries for JSX. Place \`<ErrorBoundary>\` **outside** \`<Suspense>\` so that if a lazy chunk fails to download (network drop) or a \`use(promise)\` rejects, the Error Boundary catches the rejection and renders a retry UI instead of leaving the spinner spinning forever. Also pair Suspense updates with \`startTransition\` when switching tabs so React keeps showing the current UI rather than flashing back to a skeleton fallback.

## Boundary responsibilities

| Boundary | Catches | Does NOT catch | Typical placement |
| --- | --- | --- | --- |
| \`<Suspense>\` | \`React.lazy\`, \`use(promise)\`, Suspense queries | Unhandled exceptions | Around independent page cards/routes |
| \`ErrorBoundary\` (class or \`react-error-boundary\`) | Render errors, lifecycle throws, rejected \`use()\` | Event handler throws, \`setTimeout\`, SSR errors (use \`error.tsx\`) | Above \`<Suspense>\` + per isolated widget |

## Why Error Boundaries are still class components (or wrapper libraries)

React still requires \`static getDerivedStateFromError\` and \`componentDidCatch\` on a class component (or a lightweight wrapper like \`react-error-boundary\`) because no hook equivalent currently exists to catch descendant render throws cleanly during reconciliation. Use \`getDerivedStateFromError\` to flip fallback UI state synchronously during render, and \`componentDidCatch(error, info)\` to forward the component stack trace to Sentry or OpenTelemetry during commit.

## Common pitfalls

- Calling \`React.lazy(() => import(...))\` *inside* another component's render function, creating a brand-new lazy component every render and resetting state infinitely.
- Placing \`<Suspense>\` outside \`<ErrorBoundary>\`—or forgetting an Error Boundary around \`React.lazy\`—so failed chunk fetches crash the app.
- Expecting an Error Boundary to catch async \`onClick\` errors; handle those in \`try/catch\` or store error state and rethrow/render inline.

## Interview soundbite

**"Pair \`React.lazy\` inside \`<Suspense>\` for declarative loading boundaries and wrap them in an \`ErrorBoundary\` so failed chunks or async rejections degrade gracefully with recovery UI."**`,
      code: `import { Component, Suspense, lazy, type ReactNode } from "react";

// Must be declared at module scope, never inside a component render
const AnalyticsPanel = lazy(() => import("./AnalyticsPanel"));

class PanelErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <button onClick={() => this.setState({ hasError: false })}>
          Failed to load panel — Retry
        </button>
      );
    }
    return this.props.children;
  }
}

export function DashboardSection() {
  return (
    <PanelErrorBoundary>
      <Suspense fallback={<div aria-busy="true">Loading analytics...</div>}>
        <AnalyticsPanel />
      </Suspense>
    </PanelErrorBoundary>
  );
}`,
      codeLanguage: "tsx",
      explanation:
        "Suspense handles pending lazy chunks and async reads declaratively, while Error Boundaries wrap Suspense to catch render crashes and rejected network loads.",
      followUpQuestions: [
        "What happens if you declare React.lazy() inside a parent component's body?",
        "Why don't Error Boundaries catch errors thrown inside onClick event handlers?",
        "How does wrapping a tab switch in startTransition prevent Suspense from flashing back to the fallback skeleton?",
      ],
    },
    {
      id: "react-profiling-code-splitting",
      question:
        "How do you diagnose React performance bottlenecks using React DevTools Profiler and optimize large apps (code splitting, virtualization, state colocation)?",
      answer: `Always **measure before optimizing**: open **React DevTools Profiler** (with *"Record why each component rendered"* enabled) alongside Chrome DevTools Performance flamecharts to distinguish **wasted re-renders** (many fast commits caused by lifted state or unstable props) from **expensive single renders** (huge lists, synchronous layout reads, or large JS bundles). Fix root causes in order of leverage: **state colocation & composition → code splitting → list virtualization → targeted memoization**.

## The four high-leverage optimization levers

| Bottleneck seen in Profiler | Root fix | Impact |
| --- | --- | --- |
| Root state re-renders entire page | **State colocation** (push state down to leaf) or \`children\` slot | Eliminates whole-tree wasted work |
| Rendering 5,000+ table/feed DOM nodes | **Windowing / Virtualization** (\`@tanstack/react-virtual\`) | Cuts DOM nodes from 5,000 to ~25 |
| Huge initial JS bundle delaying TTI/INP | **Route & heavy-widget \`React.lazy\`** (charts, Monaco, PDF) | Shrinks parse/compile/hydration cost |
| Expensive child re-renders on identical inputs | **\`React.memo\` + \`useCallback\` / React Compiler** | Skips subtree diffing cleanly |

## Why state colocation beats premature \`React.memo\`

Wrapping 50 components in \`React.memo\` adds comparison overhead and breaks easily whenever one inline object prop slips through. Moving a tooltip's \`isOpen\` state or search input down into its own small component—or hoisting static subtrees via \`children\`—makes the parent stop re-rendering entirely with zero memoization boilerplate. When a slow commit *is* caused by rendering thousands of rows or heavy third-party editors, virtualize the list window and code-split the heavy bundle so initial load and INP stay fast.

## Common pitfalls

- Optimizing micro-calculations with \`useMemo\` while rendering 3,000 unvirtualized \`<tr>\` elements into the DOM.
- Profiling in React **development** mode (which includes StrictMode double-renders and dev warnings) instead of a production build or \`profiling\` bundle.
- Splitting tiny 2KB components with \`React.lazy\`, adding extra network round-trips for negligible byte savings instead of grouping lazy boundaries by route or heavy feature modal.

## Interview soundbite

**"Profile in production-like builds with 'Why did this render' first; then solve wasted renders via state colocation and composition, DOM bloat via virtualization, and bundle weight via route/widget code splitting before reaching for manual memoization."**`,
      code: `import { useState, type ReactNode } from "react";

// State colocation: typing here never re-renders ExpensiveSidebar
function SearchInputBox() {
  const [query, setQuery] = useState("");
  return (
    <input
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      placeholder="Filter..."
    />
  );
}

// Composition: children reference stays identical when wrapper state updates
export function DashboardShell({ sidebar }: { sidebar: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div data-collapsed={collapsed}>
      <button onClick={() => setCollapsed((c) => !c)}>Toggle</button>
      <SearchInputBox />
      {sidebar}
    </div>
  );
}`,
      codeLanguage: "tsx",
      explanation:
        "Profile with React DevTools first, then apply state colocation, component composition, virtualization, and code splitting before adding manual React.memo.",
      followUpQuestions: [
        "Why does React DevTools Profiler show misleading timings in development mode compared to production?",
        "When is list virtualization better than pagination or React.memo?",
        "How do you decide which components deserve React.lazy code splitting?",
      ],
    },
  ],
};

export const reactFiberPerformanceMeta: Record<string, FrontendQuestionMeta> = {
  "react-fiber-architecture": {
    slug: "react-fiber-architecture-and-lanes",
    difficulty: "hard",
    priority: "very-high",
    tags: ["react", "fiber", "reconciliation", "concurrency"],
    relatedQuestionIds: [
      "react-render-vs-commit",
      "react-batching-concurrent-priorities",
      "react-concurrent-transitions",
    ],
    estimatedReadMinutes: 6,
    frontendVersions: ["React 18", "React 19"],
  },
  "react-batching-concurrent-priorities": {
    slug: "automatic-batching-and-flushsync",
    difficulty: "medium",
    priority: "high",
    tags: ["react", "batching", "flushsync", "concurrency"],
    relatedQuestionIds: [
      "react-usestate-batching",
      "react-fiber-architecture",
      "react-concurrent-transitions",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["React 18", "React 19"],
  },
  "react-concurrent-transitions": {
    slug: "usetransition-and-usedeferredvalue-vs-debounce",
    difficulty: "medium",
    priority: "very-high",
    tags: ["react", "concurrency", "usetransition", "usedeferredvalue"],
    relatedQuestionIds: [
      "react-fiber-architecture",
      "react-batching-concurrent-priorities",
      "react-forms-actions-optimistic",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["React 18", "React 19"],
  },
  "react-context-rerenders": {
    slug: "react-context-rerender-optimization",
    difficulty: "medium",
    priority: "very-high",
    tags: ["react", "context", "performance", "rerenders"],
    relatedQuestionIds: [
      "react-usereducer-context-architecture",
      "react-usememo-usecallback",
      "react-global-state-redux-zustand",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["React 18", "React 19"],
  },
  "react-suspense-lazy-error-boundaries": {
    slug: "suspense-react-lazy-and-error-boundaries",
    difficulty: "medium",
    priority: "very-high",
    tags: ["react", "suspense", "error-boundary", "code-splitting"],
    relatedQuestionIds: [
      "react-streaming-selective-hydration",
      "react-data-fetching-race-conditions",
      "react-profiling-code-splitting",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["React 18", "React 19"],
  },
  "react-profiling-code-splitting": {
    slug: "profiling-react-performance-and-code-splitting",
    difficulty: "medium",
    priority: "high",
    tags: ["react", "performance", "profiler", "virtualization"],
    relatedQuestionIds: [
      "react-usememo-usecallback",
      "react-context-rerenders",
      "react-suspense-lazy-error-boundaries",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["React 18", "React 19"],
  },
};

export const reactFiberPerformanceViz: Record<string, Diagram> = {
  "react-fiber-architecture": {
    type: "graph",
    title: "Fiber Double Buffering & Linked Traversal",
    data: {
      directed: true,
      highlightPath: ["root", "wip", "commit"],
      nodes: [
        { id: "root", label: "FiberRoot\nPoints to current tree", x: 12, y: 50, color: "primary" },
        { id: "current", label: "current Fiber\nLive screen UI", x: 42, y: 24, color: "info" },
        { id: "wip", label: "workInProgress\nInterruptible Lanes", x: 42, y: 76, color: "accent" },
        { id: "yield", label: "shouldYield()\nUrgent input preempts", x: 72, y: 76, color: "warning" },
        { id: "commit", label: "Atomic Swap\nroot.current = wip", x: 84, y: 24, color: "success" },
      ],
      edges: [
        { from: "root", to: "current", label: "active" },
        { from: "current", to: "wip", label: "alternate" },
        { from: "wip", to: "yield", label: "pause/resume" },
        { from: "wip", to: "commit", label: "complete" },
        { from: "commit", to: "root", label: "swap pointer" },
      ],
    },
  },
  "react-batching-concurrent-priorities": {
    type: "flow",
    title: "Automatic Batching vs flushSync Escape Hatch",
    direction: "horizontal",
    data: [
      { label: "Async / Event Updates\nsetA(), setB(), setC()", color: "info" },
      { label: "Batch Queue\nCoalesced in microtask", color: "primary" },
      { label: "Single Render + Commit\nDefault React 18+ path", color: "success" },
      { label: "flushSync() Escape\nImmediate DOM measurement", color: "warning" },
    ],
  },
  "react-concurrent-transitions": {
    type: "table-visual",
    title: "Urgent Updates vs Transitions vs Debounce",
    data: [
      {
        label: "Urgent State (Typing)",
        color: "primary",
        children: [
          { label: "Synchronous / immediate lane" },
          { label: "Never blocked by heavy list filters" },
        ],
      },
      {
        label: "startTransition / useDeferredValue",
        color: "accent",
        children: [
          { label: "Starts immediately with zero timer delay" },
          { label: "Interruptible & restarts if user types again" },
        ],
      },
      {
        label: "Debounce (setTimeout)",
        color: "info",
        children: [
          { label: "Waits fixed N ms before firing" },
          { label: "Essential for throttling backend HTTP calls" },
        ],
      },
    ],
  },
  "react-context-rerenders": {
    type: "layers",
    title: "Stopping Context Re-Render Cascades",
    data: [
      {
        label: "AuthDispatchContext — stable dispatch identity (buttons never re-render)",
        color: "success",
      },
      {
        label: "AuthStateContext — memoized state value ({ user })",
        color: "primary",
        children: [
          { label: "Static {children} slot skips intermediate re-renders", color: "info" },
          { label: "Only active useContext(AuthStateContext) readers update", color: "accent" },
        ],
      },
    ],
  },
  "react-suspense-lazy-error-boundaries": {
    type: "hierarchy",
    title: "Composable Error & Suspense Boundary Tree",
    data: [
      {
        label: "<ErrorBoundary> — catches chunk failures & rejected use() reads",
        color: "warning",
        children: [
          {
            label: "<Suspense fallback={<Skeleton />}> — catches pending async boundaries",
            color: "info",
            children: [
              { label: "<LazyPanel /> — dynamic import() split chunk", color: "success" },
            ],
          },
        ],
      },
    ],
  },
  "react-profiling-code-splitting": {
    type: "flow",
    title: "React Performance Optimization Ladder",
    direction: "horizontal",
    data: [
      { label: "1. Measure\nDevTools Profiler flamechart", color: "info" },
      { label: "2. Colocate State\nMove state down + children", color: "primary" },
      { label: "3. Virtualize & Split\nWindow lists + React.lazy", color: "accent" },
      { label: "4. Memoize\nReact.memo / Compiler", color: "success" },
    ],
  },
};
