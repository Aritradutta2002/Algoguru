import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewQuestion } from "../types";

export const hooksCQuestions: InterviewQuestion[] = [
  {
    id: "react-custom-hooks-usereducer",
    question:
      "How do you design clean custom hooks, and when should you choose useReducer over multiple useState calls?",
    answer: `A **custom hook** is a regular JavaScript function whose name starts with \`use\` and that composes built-in React hooks to encapsulate reusable **stateful logic**—not shared state itself. Each component calling a custom hook receives its own isolated state and effects. Reach for **\`useReducer\`** instead of multiple \`useState\` calls when state fields transition together, next state depends on complex previous state, or you want to pass a stable \`dispatch\` function down without recreating callbacks.

## Custom hooks share logic, not state

A common misconception is that calling \`useAuth()\` in two sibling components makes them share one state box. In reality, \`useAuth()\` simply installs separate \`useState\`/\`useEffect\` slots onto each component's Fiber hook list. To share actual state across components, back the hook with React Context, an external store (\`useSyncExternalStore\`), or a query cache.

## \`useState\` vs \`useReducer\` decision matrix

| Criteria | Multiple \`useState\` | \`useReducer\` |
| --- | --- | --- |
| Coupling | Independent values (search query, modal open) | Coupled state machine (\`status\`, \`data\`, \`error\`) |
| Transitions | Simple direct \`setValue\` calls | Named domain actions (\`FETCH_SUCCESS\`, \`RETRY\`) |
| Callback stability | Updaters need deps or functional form | \`dispatch\` identity is guaranteed stable forever |
| Testing | Tested through component interaction | Pure \`reducer(state, action)\` tested directly |

## Custom hook API design tips

- Return an explicit object (\`{ data, status, retry }\`) when returning 3+ fields, or a fixed tuple (\`[value, setValue]\`) when mimicking \`useState\` so callers can rename freely.
- Keep effects inside the hook strictly scoped with cleanups so callers never leak listeners.
- Accept options or callbacks cleanly—wrap transient callback props with \`useEffectEvent\` (or a ref) if you don't want changing inline functions to re-trigger internal effects.

## Common pitfalls

- Naming a function \`useSomething\` that calls no hooks (breaks lint clarity) or calling hooks inside plain helper functions not prefixed with \`use\`.
- Dispatching inside a reducer or mutating \`state\` in place instead of returning a fresh object/array.
- Returning unstable inline objects/functions from a shared hook used inside memoized dependencies without memoizing the returned callbacks.

## Interview soundbite

**"Custom hooks encapsulate reusable stateful logic with per-caller Fiber state, and \`useReducer\` shines whenever multiple fields transition together as a testable state machine with a stable \`dispatch\`."**`,
    code: `import { useCallback, useReducer } from "react";

type AsyncState<T> =
  | { status: "idle"; data: null; error: null }
  | { status: "loading"; data: T | null; error: null }
  | { status: "success"; data: T; error: null }
  | { status: "error"; data: null; error: string };

type Action<T> =
  | { type: "START" }
  | { type: "RESOLVE"; data: T }
  | { type: "REJECT"; error: string };

function asyncReducer<T>(state: AsyncState<T>, action: Action<T>): AsyncState<T> {
  switch (action.type) {
    case "START":
      return { status: "loading", data: state.data, error: null };
    case "RESOLVE":
      return { status: "success", data: action.data, error: null };
    case "REJECT":
      return { status: "error", data: null, error: action.error };
  }
}

export function useAsyncTask<T>(task: () => Promise<T>) {
  const [state, dispatch] = useReducer(asyncReducer<T>, {
    status: "idle",
    data: null,
    error: null,
  });

  const run = useCallback(async () => {
    dispatch({ type: "START" });
    try {
      const data = await task();
      dispatch({ type: "RESOLVE", data });
    } catch (err) {
      dispatch({ type: "REJECT", error: err instanceof Error ? err.message : "Error" });
    }
  }, [task]);

  return { ...state, run };
}`,
    codeLanguage: "tsx",
    explanation:
      "Custom hooks reuse stateful behavior per component instance, while useReducer centralizes coupled transitions into a pure, testable reducer with stable dispatch identity.",
    followUpQuestions: [
      "Do two components calling the same custom hook share the same state?",
      "Why is useReducer's dispatch function safe to omit from useEffect dependency arrays?",
      "How do you handle a callback passed into a custom hook without resetting its internal effect on every render?",
    ],
  },
  {
    id: "react-stale-closures-hooks",
    question:
      "What causes stale closures in React hooks (setInterval, event listeners, async handlers), and how do you fix them cleanly?",
    answer: `A **stale closure** happens when a callback created during an earlier render—inside \`useEffect\`, \`setTimeout\`, \`setInterval\`, or a memoized handler—captures an old render's \`state\` or \`props\` snapshot and keeps reading those outdated values after newer renders have occurred. Because every React render has its own immutable \`const\` props and state bindings, an effect with \`[]\` dependencies stays locked onto render #1's variables forever.

## Why closures go stale in React

In \`function Counter() { const [count, setCount] = useState(0); ... }\`, \`count\` is a fresh constant per render. If \`useEffect(() => { const id = setInterval(() => setCount(count + 1), 1000); return () => clearInterval(id); }, [])\` runs once on mount, the timer callback closes over \`count === 0\`. Every second it calls \`setCount(0 + 1)\`, leaving the UI stuck at \`1\`.

## Four clean fixes and when to use each

| Fix | How it works | Best for |
| --- | --- | --- |
| **Functional state updater** | \`setCount(c => c + 1)\` reads latest queued state | Counters, toggles, list appends |
| **Complete dependency array** | Add \`[count]\` (or extract reducer) | Effects that genuinely depend on current values |
| **\`useRef\` latest-value mirror** | Sync \`latestRef.current = callback\` in effect/render | Event listeners & imperative subscriptions |
| **\`useEffectEvent\`** (React 19.2+) | Separates reactive effect setup from non-reactive read | Logging, toasts, reading theme inside socket effect |

## Output-prediction trap

If an event handler logs \`count\` immediately after calling \`setCount(count + 1)\`, it still prints the **old** \`count\` because \`setCount\` schedules the next render rather than mutating the current render's \`const count\` binding. Even \`setTimeout(() => console.log(count), 3000)\` triggered on click #1 prints \`0\` after 3 seconds even if the user clicked 5 more times—unless you read from a ref.

## Common pitfalls

- Silencing \`react-hooks/exhaustive-deps\` to prevent an interval from resetting, introducing silent stale-state bugs.
- Calling \`setCount(count + 1)\` twice in the same click handler expecting \`+2\` (both read the same snapshot; use \`setCount(c => c + 1)\`).
- Mutating \`ref.current\` inconsistently during render in concurrent mode instead of syncing inside \`useLayoutEffect\`/\`useEffect\`.

## Interview soundbite

**"Each render captures an immutable snapshot of props and state; stale closures arise when long-lived callbacks read old snapshots, fixed via functional updaters, accurate deps, \`useRef\`, or \`useEffectEvent\`."**`,
    code: `import { useEffect, useRef, useState } from "react";

export function LiveTicker({ step }: { step: number }) {
  const [count, setCount] = useState(0);
  const stepRef = useRef(step);

  // Keep ref synchronized with the latest prop without restarting the interval
  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  useEffect(() => {
    const id = setInterval(() => {
      // Functional updater avoids closing over stale count
      setCount((prev) => prev + stepRef.current);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const bumpTwice = () => {
    setCount((prev) => prev + 1);
    setCount((prev) => prev + 1);
    // Note: \`count\` in this closure still holds the pre-click snapshot!
  };

  return <button onClick={bumpTwice}>Count: {count}</button>;
}`,
    codeLanguage: "tsx",
    explanation:
      "Stale closures occur when long-lived callbacks capture an earlier render's state snapshot; fix them with functional state updaters, full dependencies, refs, or useEffectEvent.",
    followUpQuestions: [
      "What happens if you call setCount(count + 1) three times in one click handler vs setCount(c => c + 1)?",
      "Why is disabling eslint react-hooks/exhaustive-deps dangerous here?",
      "How does React's useEffectEvent solve stale closures without restarting effects?",
    ],
  },
  {
    id: "react-useid-usesyncexternalstore",
    question:
      "How do useSyncExternalStore and useId solve external state tearing and SSR-safe accessibility IDs in React 18/19?",
    answer: `**\`useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)\`** is React's built-in hook for subscribing cleanly to external mutable stores (browser APIs like \`matchMedia\`, Zustand, Redux) without **tearing** during concurrent rendering. **\`useId()\`** generates deterministic, globally unique IDs across server and client renders so accessibility attributes like \`htmlFor\` and \`aria-describedby\` never cause hydration mismatches.

## Why \`useEffect\` + \`useState\` tears in Concurrent React

When React pauses a low-priority concurrent render to handle a high-priority click, an external mutable store (like \`window.innerWidth\` or a Redux store outside React) can change mid-render. Components rendered before the pause see value A while components rendered after see value B—producing visually inconsistent "torn" UI. \`useSyncExternalStore\` guarantees a consistent snapshot across the entire render pass and forces a synchronous fallback if the store mutates mid-render.

## Contract details for both hooks

| Hook | Key parameters | Crucial invariant |
| --- | --- | --- |
| \`useSyncExternalStore\` | \`subscribe\`, \`getSnapshot\`, \`getServerSnapshot\` | \`getSnapshot\` must return a **cached/referentially stable** value if unchanged |
| \`useId\` | No arguments; returns string like \`:r1:\` | Never use \`useId()\` as a list \`key\` prop; use for ARIA/label IDs only |

Because React invokes \`getSnapshot\` frequently, returning a brand-new object literal (\`{ width: window.innerWidth }\`) every call triggers an infinite re-render loop! Always return a primitive or memoize the snapshot object when the underlying store hasn't changed. For composite form fields that need several linked accessibility IDs (like a label, helper hint, and validation message), call \`useId()\` once per component and derive suffixes such as \`\${baseId}-hint\` and \`\${baseId}-error\` rather than calling \`useId()\` multiple times.

## Common pitfalls

- Returning \`{ matches: mq.matches }\` directly from \`getSnapshot\` instead of a boolean primitive or cached reference, causing infinite re-render loops.
- Omitting \`getServerSnapshot\` when rendering with SSR/Next.js, throwing a missing-snapshot error on the server or triggering hydration mismatches.
- Using \`useId()\` to generate array \`key\` props instead of stable data IDs, or using it in CSS selectors directly without \`CSS.escape\` (since React 18 IDs contain colons like \`:r0:\` and React 19 uses \`_r_\` prefixes).

## Interview soundbite

**"\`useSyncExternalStore\` prevents concurrent UI tearing when reading external mutable stores—requiring cached \`getSnapshot\` values and \`getServerSnapshot\` for SSR—while \`useId\` generates hydration-safe ARIA IDs."**`,
    code: `import { useId, useSyncExternalStore } from "react";

function subscribeOnline(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

export function StatusField() {
  const inputId = useId();
  const hintId = \`\${inputId}-hint\`;

  const isOnline = useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine, // Primitive snapshot is referentially stable
    () => true              // Deterministic SSR server snapshot
  );

  return (
    <div>
      <label htmlFor={inputId}>Sync endpoint</label>
      <input id={inputId} aria-describedby={hintId} disabled={!isOnline} />
      <p id={hintId}>{isOnline ? "Connected" : "Offline — edits paused"}</p>
    </div>
  );
}`,
    codeLanguage: "tsx",
    explanation:
      "useSyncExternalStore prevents tearing on external stores with stable snapshots and SSR fallbacks, while useId generates hydration-safe unique IDs for accessible form controls.",
    followUpQuestions: [
      "What is concurrent tearing, and why does useSyncExternalStore force synchronous re-renders if the store changes?",
      "Why does returning a fresh object literal from getSnapshot cause an infinite loop?",
      "Why should you never use useId() to generate React list keys?",
    ],
  },
];

export const hooksCMeta: Record<string, FrontendQuestionMeta> = {
  "react-custom-hooks-usereducer": {
    slug: "custom-hooks-and-usereducer-patterns",
    difficulty: "medium",
    priority: "high",
    tags: ["react", "hooks", "custom-hooks", "usereducer"],
    relatedQuestionIds: [
      "react-rules-of-hooks",
      "react-usereducer-context-architecture",
      "react-usememo-usecallback",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["React 18", "React 19"],
  },
  "react-stale-closures-hooks": {
    slug: "react-stale-closures-in-hooks",
    difficulty: "medium",
    priority: "very-high",
    tags: ["react", "hooks", "closures", "useeffect"],
    relatedQuestionIds: [
      "react-useeffect-lifecycle",
      "react-usestate-batching",
      "react-custom-hooks-usereducer",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["React 18", "React 19"],
  },
  "react-useid-usesyncexternalstore": {
    slug: "usesyncexternalstore-and-useid-patterns",
    difficulty: "hard",
    priority: "high",
    tags: ["react", "hooks", "concurrency", "ssr", "accessibility"],
    relatedQuestionIds: [
      "react-global-state-redux-zustand",
      "react-hydration-mismatches",
      "react-concurrent-transitions",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["React 18", "React 19"],
  },
};

export const hooksCVisualizations: Record<string, Diagram> = {
  "react-custom-hooks-usereducer": {
    type: "flow",
    title: "useReducer Predictable State Machine",
    direction: "horizontal",
    data: [
      { label: "UI Event\ndispatch({ type: 'START' })", color: "primary" },
      { label: "Pure Reducer\n(state, action) => nextState", color: "info" },
      { label: "Updated Snapshot\nSingle coupled object", color: "accent" },
      { label: "Component Re-render\nStable dispatch prop", color: "success" },
    ],
  },
  "react-stale-closures-hooks": {
    type: "layers",
    title: "Render Snapshots vs Stale Effect Closures",
    data: [
      {
        label: "Render #1 (count = 0) — Effect with [] deps locks onto count = 0",
        color: "warning",
        children: [
          { label: "setCount(count + 1) always computes 0 + 1", color: "muted" },
        ],
      },
      {
        label: "Fixes — Functional updater setCount(c => c + 1) or latestRef.current",
        color: "success",
      },
    ],
  },
  "react-useid-usesyncexternalstore": {
    type: "flow",
    title: "useSyncExternalStore Anti-Tearing Flow",
    direction: "horizontal",
    data: [
      { label: "External Store\nMutates outside React", color: "warning" },
      { label: "subscribe()\nNotifies React listener", color: "info" },
      { label: "getSnapshot()\nCached immutable check", color: "primary" },
      { label: "Consistent UI\nSame value across tree", color: "success" },
    ],
  },
};
