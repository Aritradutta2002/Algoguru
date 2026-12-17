import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewQuestion } from "../types";

export const hooksAQuestions: InterviewQuestion[] = [
  {
    id: "react-rules-of-hooks",
    question: "What are the Rules of Hooks, and why does React require them?",
    answer: `Hooks must be called at the **top level** of function components or custom hooks, in the same order on every render. Never call them inside conditions, loops, nested functions, or after a conditional early return, and only call them from React functions whose names start with \`use\`. React stores each hook's state by call order, so a skipped or reordered hook makes the component read the wrong slot.

## The two rules

1. **Only call Hooks at the top level.** Call them before any conditional returns, and never inside \`if\`, \`for\`, \`while\`, or callbacks. Put conditions *inside* the hook or move branching into a child component.
2. **Only call Hooks from React functions.** Call them from function components or custom hooks, not from ordinary utility functions. That is also why custom hooks must start with \`use\`, so the linter can verify their usage.

The \`eslint-plugin-react-hooks\` rules \`rules-of-hooks\` and \`exhaustive-deps\` enforce both the call-order rule and honest dependency arrays.

## Why the rules exist

React does not track hooks by variable name. Each component instance has an ordered list of hook slots stored internally on its Fiber node (\`memoizedState\`). On the first render, calling \`useState\`, then \`useEffect\`, then \`useRef\` fills slot 1, slot 2, and slot 3. On every later render, React just walks that list in call order and hands each call the next slot.

If render two skips a hook, every hook after it shifts down one slot: \`useEffect\` receives the data that belonged to \`useState\`, and React eventually throws "Rendered fewer hooks than expected" or "Rendered more hooks than during the previous render". The rule is not stylistic; breaking it corrupts hook state.

| Pattern | Allowed? | Fix |
| --- | --- | --- |
| \`if (open) useEffect(...)\` | No | Call the hook always; check \`open\` inside it |
| \`useState\` inside a loop | No | Extract one child component per item |
| Hook after an early return | No | Run all hooks first, then return conditionally |
| Conditional custom hook call | No | Call it unconditionally, pass an \`enabled\` flag |
| Hook inside an event handler | No | Use the setter or plain logic in the handler |

## Example walkthrough

A badge component conditionally called \`useState\` when \`enabled\` was true and then called \`useEffect\`. On the first render with \`enabled = false\`, \`useEffect\` occupied slot 1. When \`enabled\` later flipped to true, \`useState\` took slot 1 and \`useEffect\` shifted to slot 2, so React crashed with a hook count error. The fix is to call both hooks unconditionally and branch inside the effect, or to render a separate \`<EnabledBadge />\` child.

## Custom hooks and the same rules

Custom hooks compose built-in hooks, so they inherit the ordering constraint. Each call to a custom hook gets its own isolated state slots. Calling a custom hook in two components does not share state, and calling it conditionally inside one component breaks that component's slot ordering just like a raw hook would.

## Common pitfalls

- **Early return before hooks**: fetching guards like \`if (loading) return <Spinner />\` placed above \`useEffect\` change the number of hooks between renders.
- **Hooks in nested helper functions**: a \`function handleClick() { useState(...) }\` is invalid because it is not called during render in order.
- **"Fixing" it by disabling the lint rule**: the error usually returns as corrupted state on a later render.
- **Assuming hooks run on every call**: \`useState\` and \`useRef\` still must be called unconditionally even though they do not re-create state.

## Interview soundbite

**React identifies hooks by call order, not by name, so every render must execute the exact same hooks in the exact same order; conditional logic goes inside hooks or into child components.**`,
    code: `import { useEffect, useState } from "react";

// BROKEN: a hook is skipped whenever enabled is false, so later hooks
// shift into the wrong slot and React throws a hook-order error.
function BrokenBadge({ enabled }: { enabled: boolean }) {
  if (enabled) {
    const [count] = useState(0); // sometimes slot 1
    console.log(count);
  }
  useEffect(() => {
    console.log("enabled changed");
  }, [enabled]); // slot 1 when disabled, slot 2 when enabled
  return null;
}

// FIXED: every hook runs unconditionally in a stable order.
function FixedBadge({ enabled }: { enabled: boolean }) {
  const [count, setCount] = useState(0); // always slot 1

  useEffect(() => {
    if (!enabled) return; // condition lives inside the effect
    console.log("active with count", count);
  }, [enabled, count]); // always slot 2

  return (
    <button disabled={!enabled} onClick={() => setCount((c) => c + 1)}>
      {enabled ? count : "off"}
    </button>
  );
}`,
    codeLanguage: "tsx",
    explanation:
      "Hooks are tracked per component by their call order, so conditional or looped hook calls shift slots and corrupt state.",
    followUpQuestions: [
      "How does a custom hook get its own state when called in two components?",
      "Why can't you call a hook inside an event handler?",
      "What does the exhaustive-deps lint rule catch?",
      "How does React store hooks internally on a Fiber node?",
    ],
  },
  {
    id: "react-usestate-batching",
    question:
      "How does useState work with lazy initialization, functional updates, and automatic batching?",
    answer: `\`useState\` returns a state snapshot and a setter that schedules renders instead of mutating the variable immediately. React 18+ automatically batches updates from events, promises, timeouts, and native handlers into a single render. Use the lazy initializer for expensive initial state and functional updaters whenever the next state depends on the previous value.

## State is a snapshot

When you write \`const [count, setCount] = useState(0)\`, \`count\` is a constant for that render. Calling \`setCount\` does not change it inside the current handler; it queues an update and asks React to render again. That is why three calls to \`setCount(count + 1)\` only increase the value once: all three read the same snapshot.

Functional updaters receive the latest pending state, so three \`setCount((c) => c + 1)\` calls apply in sequence and produce three increments. Updaters must be pure because React may call them twice in development StrictMode and applies them later during rendering.

## Lazy initialization

The argument to \`useState\` is only used on the first render, but the expression itself is evaluated every render. \`useState(createExpensiveState())\` runs \`createExpensiveState\` on every render and throws the result away. Pass the function instead: \`useState(createExpensiveState)\` lets React call it only on mount, which is ideal for reading \`localStorage\`, parsing large payloads, or building maps.

## Automatic batching in React 18+

React 17 batched updates only inside React event handlers. React 18 batches every update from the same tick, whether it originates in a click handler, a \`setTimeout\`, a promise continuation, or a native event listener. Multiple state variables updated together produce one render and one commit.

| Pattern | Result |
| --- | --- |
| \`setCount(count + 1)\` three times | Count increases once |
| \`setCount((c) => c + 1)\` three times | Count increases three times |
| \`setName("a"); setAge(1)\` in one click | One re-render |
| \`useState(loadDraft())\` | \`loadDraft\` runs every render |
| \`useState(loadDraft)\` | \`loadDraft\` runs once on mount |

## Example walkthrough

A draft editor initializes from \`localStorage\` using a lazy initializer. Clicking "Add tag" calls two functional setters, one appending a tag and one filling an empty title. Both queue against the pending state and React commits a single re-render. Saving after an \`await\` also batches the \`saving\` flag and the draft update.

## Common pitfalls

- **Reading state right after setting it**: \`setCount(count + 1); console.log(count)\` logs the old value.
- **Direct updates on stale closures**: async callbacks that compute from a captured \`count\` overwrite newer changes; use an updater.
- **Calling the initializer**: \`useState(loadDraft())\` pays the cost every render; pass \`loadDraft\` without parentheses.
- **Forgetting batching is per update queue**: batching reduces renders, not the need to keep updates pure or immutable.
- **Assuming an exact render count**: React may render extra times (StrictMode, bailouts); never encode side effects in render that assume one run. If the same value is set, React may skip rendering, though it can still call your component once before discarding the result.

## Interview soundbite

**useState schedules renders with snapshot semantics, React 18 batches all updates in the same tick automatically, and functional updaters plus lazy initializers keep those updates correct and cheap.**`,
    code: `import { useState } from "react";

type Draft = { title: string; tags: string[] };

// Expensive initializer: reads storage and parses JSON.
function loadDraft(): Draft {
  const saved = localStorage.getItem("draft");
  return saved ? (JSON.parse(saved) as Draft) : { title: "", tags: [] };
}

export function DraftEditor() {
  // Pass the function itself: React calls loadDraft only on mount.
  const [draft, setDraft] = useState<Draft>(loadDraft);
  const [saving, setSaving] = useState(false);

  function addTag(tag: string) {
    // Functional updates read the latest pending state, never a stale snapshot.
    setDraft((prev) => ({ ...prev, tags: [...prev.tags, tag] }));
    setDraft((prev) => ({ ...prev, title: prev.title || "Untitled" }));
    // React 18 batches both updates into one re-render.
  }

  async function save() {
    setSaving(true);
    await Promise.resolve(); // pretend API call; updates after await batch too
    setDraft((prev) => ({ ...prev, title: prev.title || "Untitled" }));
    setSaving(false);
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); void save(); }}>
      <input
        value={draft.title}
        onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
        placeholder="Title"
      />
      <button type="button" onClick={() => addTag("react")}>Add tag</button>
      <button type="submit" disabled={saving}>
        {saving ? "Saving..." : "Save"}
      </button>
    </form>
  );
}`,
    codeLanguage: "tsx",
    explanation:
      "State setters schedule renders against immutable snapshots, functional updaters see the latest queued state, lazy initializers run once, and React 18 batches all updates in the same tick.",
    followUpQuestions: [
      "What is the difference between setState with a value and with an updater function?",
      "How would you opt out of automatic batching, and why is it rarely a good idea?",
      "Why does StrictMode call your updater function twice in development?",
      "When does React bail out of re-rendering after a state update?",
    ],
  },
  {
    id: "react-useeffect-lifecycle",
    question:
      "Describe the useEffect lifecycle: when does it run, how does cleanup work, and how do dependencies control it?",
    answer: `\`useEffect(setup, dependencies)\` lets a component synchronize with external systems after rendering. React runs setup after the commit has been painted, runs cleanup before the next setup whenever a dependency changes, and runs cleanup a final time on unmount. Omit the dependency array to run after every commit, pass \`[]\` to run only on mount and unmount, or list dependencies to re-run when any of them changes by \`Object.is\`.

## The lifecycle in order

1. **Render**: the component function runs and returns JSX using the current props and state.
2. **Commit**: React applies DOM mutations.
3. **Paint**: the browser usually paints the frame. React may run effects slightly before paint for discrete interactions like clicks, so do not build visual logic on exact timing.
4. **Setup**: the effect callback runs and closes over the values from that render.
5. **Dependency change**: React renders and commits again, then runs the previous effect's cleanup before running the new setup.
6. **Unmount**: React runs the last cleanup, which should undo subscriptions, timers, and listeners.

In development StrictMode, React runs setup, cleanup, and setup once more on mount to verify your effect is resilient to remounting. Production runs the normal cycle only.

| Dependency array | Setup runs | Cleanup runs |
| --- | --- | --- |
| Omitted | After every render | Before the next setup and on unmount |
| \`[]\` | Once after mount | On unmount |
| \`[roomId, theme]\` | After mount and whenever either value changes | Before the next setup and on unmount |

## What effects are for, and what they are not

Effects are an escape hatch to synchronize with code outside React: websocket connections, browser APIs, timers, third-party widgets, and analytics. They are not for:

- **Deriving render data**: filter or format values at the top level of the component instead.
- **Handling user events**: put that logic in the event handler, not an effect watching a flag.
- **Resetting state when a prop changes**: pass a \`key\` to remount, or adjust state during render.
- **Chains of effects updating each other**: if effect A sets state that triggers effect B, derive the result instead.

## Example walkthrough

A profile component fetches when \`userId\` changes. The effect creates an \`AbortController\`, starts the request, and returns a cleanup that aborts it. When \`userId\` changes, React runs the cleanup first, cancelling the stale request, then runs the new setup. On unmount the final cleanup prevents setting state on an unmounted component. The StrictMode extra cycle aborts the first request and retries, which is harmless because the effect is idempotent.

## Common pitfalls

- **Missing cleanup**: subscriptions, intervals, and listeners accumulate on every re-run.
- **Lying about dependencies**: suppressing \`exhaustive-deps\` captures stale props or state and causes subtle bugs.
- **Unstable dependencies**: inline objects, arrays, or functions recreated each render retrigger the effect on every render.
- **Infinite loops**: an effect that unconditionally sets state it depends on never settles.
- **Async callback mistake**: \`useEffect(async () => ...)\` returns a Promise, not a cleanup. Define an async function inside and call it.

## Interview soundbite

**useEffect runs after commit to synchronize with external systems; the dependency array decides when setup re-runs, and cleanup always undoes the previous setup before the next one or on unmount.**`,
    code: `import { useEffect, useState } from "react";

type User = { id: string; name: string };

export function Profile({ userId }: { userId: string }) {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Fresh controller per effect run: cleanup aborts the previous request.
    const controller = new AbortController();

    async function load() {
      try {
        const res = await fetch("/api/users/" + userId, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Request failed");
        setUser((await res.json()) as User);
        setError(null);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError((err as Error).message);
        }
      }
    }

    void load();

    // Runs before the next setup (userId changed) and on unmount.
    return () => controller.abort();
  }, [userId]); // re-sync whenever userId changes

  if (error) return <p role="alert">{error}</p>;
  if (!user) return <p>Loading...</p>;
  return <h2>{user.name}</h2>;
}`,
    codeLanguage: "tsx",
    explanation:
      "useEffect runs setup after commit to sync with external systems, re-runs when listed dependencies change, and always runs the previous cleanup first and on unmount.",
    followUpQuestions: [
      "How does the cleanup function see the props and state from the render that created it?",
      "Why might an effect run twice on mount in development, and how do you handle it?",
      "When should you avoid useEffect entirely?",
      "How do you avoid race conditions when fetching data in useEffect?",
    ],
  },
];

export const hooksAMeta: Record<string, FrontendQuestionMeta> = {
  "react-rules-of-hooks": {
    slug: "rules-of-hooks-explained",
    difficulty: "medium",
    priority: "very-high",
    tags: ["react", "hooks", "rules-of-hooks", "fiber"],
    relatedQuestionIds: [
      "react-fiber-architecture",
      "react-custom-hooks-usereducer",
      "react-useeffect-lifecycle",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["React 18", "React 19"],
  },
  "react-usestate-batching": {
    slug: "usestate-batching-lazy-init",
    difficulty: "medium",
    priority: "very-high",
    tags: ["react", "hooks", "usestate", "batching"],
    relatedQuestionIds: [
      "react-batching-concurrent-priorities",
      "react-render-vs-commit",
      "react-controlled-vs-uncontrolled",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["React 18", "React 19"],
  },
  "react-useeffect-lifecycle": {
    slug: "useeffect-lifecycle-dependencies",
    difficulty: "medium",
    priority: "very-high",
    tags: ["react", "hooks", "useeffect", "lifecycle", "side-effects"],
    relatedQuestionIds: [
      "react-useeffect-vs-uselayouteffect",
      "react-strictmode-double-render",
      "react-usememo-usecallback",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["React 18", "React 19"],
  },
};

export const hooksAVisualizations: Record<string, Diagram> = {
  "react-rules-of-hooks": {
    type: "graph",
    title: "Hook slots matched by call order across renders",
    data: {
      directed: true,
      nodes: [
        { id: "r1s1", label: "Render 1 · slot 1: useState", x: 16, y: 16, color: "primary" },
        { id: "r1s2", label: "Render 1 · slot 2: useEffect", x: 16, y: 48, color: "info" },
        { id: "r1s3", label: "Render 1 · slot 3: useRef", x: 16, y: 80, color: "accent" },
        { id: "r2s1", label: "Render 2 · slot 1: useState", x: 64, y: 16, color: "primary" },
        { id: "r2s2", label: "Render 2 · slot 2: reads useRef slot", x: 64, y: 50, color: "warning" },
        { id: "r2err", label: "Error: fewer hooks than expected", x: 64, y: 84, color: "warning" },
      ],
      edges: [
        { from: "r1s1", to: "r1s2", label: "call order", directed: true },
        { from: "r1s2", to: "r1s3", label: "call order", directed: true },
        { from: "r1s1", to: "r2s1", label: "slot 1 matches", directed: true },
        { from: "r1s2", to: "r2s2", label: "expected useEffect", directed: true },
        { from: "r1s3", to: "r2err", label: "slot 3 never read", directed: true },
      ],
      highlightPath: ["r1s1", "r1s2", "r1s3"],
    },
  },
  "react-usestate-batching": {
    type: "flow",
    title: "Two functional updates batched into one render (React 18+)",
    direction: "vertical",
    data: [
      {
        label: "Click handler\nsetCount(c => c + 1); setCount(c => c + 1); setOpen(true)",
        color: "primary",
      },
      {
        label: "Update queue\nboth updaters and the open flag queued in order",
        color: "info",
      },
      {
        label: "Automatic batching\nReact flushes every queued update at the end of the event",
        color: "accent",
      },
      {
        label: "One render\nupdaters run in order: count 0 -> 1 -> 2, open = true",
        color: "success",
      },
      {
        label: "One commit\nDOM updated once for the whole batch",
        color: "muted",
      },
    ],
  },
  "react-useeffect-lifecycle": {
    type: "flow",
    title: "Effect lifecycle: render, commit, setup, cleanup",
    direction: "vertical",
    data: [
      {
        label: "Render\ncomponent function runs with current props and state",
        color: "primary",
      },
      {
        label: "Commit\nReact applies DOM mutations",
        color: "info",
      },
      {
        label: "Paint\nbrowser shows the committed frame",
        color: "muted",
      },
      {
        label: "Effect setup\nruns after commit, closes over this render's values",
        color: "accent",
      },
      {
        label: "Cleanup before next setup\ndeps changed -> undo previous subscription",
        color: "warning",
      },
      {
        label: "Final cleanup on unmount\nabort requests, clear timers, remove listeners",
        color: "success",
      },
    ],
  },
};
