import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewQuestion } from "../types";

export const fundamentalsCQuestions: InterviewQuestion[] = [
  {
    id: "react-render-vs-commit",
    question:
      "What happens during React's Render phase vs Commit phase, and why must render stay pure?",
    answer: `React updates the UI in two distinct phases: the **Render phase**, where React calls your component functions to compute the next element tree and diff Fiber nodes (interruptible, no DOM mutations), and the **Commit phase**, where React synchronously applies changes to the real DOM, updates refs, and runs layout effects followed by passive effects after paint. Because React may pause, replay, or discard work in the Render phase—and runs components twice in Strict Mode—render must remain pure and side-effect free.

## Render phase: computing the next UI description

When state changes or a parent re-renders, React walks the component tree starting from the scheduled root (or bailing out on unchanged subtrees). Calling a component during render does not touch the screen yet; it produces React elements that React compares against the \`current\` Fiber tree to build a \`workInProgress\` tree tagged with effect flags (placement, update, deletion). In concurrent features like \`startTransition\`, React can yield mid-render to let urgent typing events run first, then restart or resume rendering.

## Commit phase: mutating the DOM synchronously

Once the \`workInProgress\` tree is complete, React enters the synchronous Commit phase (never interrupted by the browser so the user never sees half-updated UI):

| Sub-phase | What React executes | Timing relative to paint |
| --- | --- | --- |
| **Before mutation** | Reads DOM snapshot (\`getSnapshotBeforeUpdate\`) | Before DOM changes |
| **Mutation** | Inserts, updates, and deletes DOM nodes; detaches old refs | Synchronous DOM write |
| **Layout** | Attaches new refs; runs \`useLayoutEffect\` cleanups and setups | Before browser paints pixels |
| **Passive (post-paint)** | Schedules and runs \`useEffect\` cleanups and setups | After browser paints |

## Common pitfalls

- Mutating external variables, firing analytics, or calling \`fetch()\` directly in the component body instead of event handlers or effects.
- Reading DOM measurements (\`getBoundingClientRect\`) during render before nodes have committed, or inside \`useEffect\` where layout adjustments cause visible flicker instead of \`useLayoutEffect\`.
- Assuming "re-render" always means "DOM update"—a component can render and produce identical JSX, resulting in zero DOM mutations during Commit.

## Interview soundbite

**"Render is pure, interruptible computation of what the UI should look like; Commit is the synchronous application of those changes to the DOM followed by \`useLayoutEffect\` before paint and \`useEffect\` after paint."**`,
    code: `import { useEffect, useLayoutEffect, useRef, useState } from "react";

export function MeasuredPanel({ open }: { open: boolean }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  // Render phase: pure calculation only (no DOM reads or side effects)
  const label = open ? "Expanded" : "Collapsed";

  // Commit (Layout sub-phase): runs synchronously before browser paint
  useLayoutEffect(() => {
    if (boxRef.current) {
      setHeight(boxRef.current.getBoundingClientRect().height);
    }
  }, [open]);

  // Commit (Passive sub-phase): runs asynchronously after browser paint
  useEffect(() => {
    document.title = \`Panel: \${label}\`;
  }, [label]);

  return (
    <div ref={boxRef}>
      <span>{label} ({Math.round(height)}px)</span>
    </div>
  );
}`,
    codeLanguage: "tsx",
    explanation:
      "React separates pure, interruptible rendering from synchronous DOM commits so concurrent rendering stays consistent and side effects run at predictable lifecycle points.",
    followUpQuestions: [
      "Why can a component re-render without causing any DOM mutations?",
      "What breaks if you trigger a network request or mutate a module-level array directly during render?",
      "Where do ref assignments (ref.current) happen inside the Commit phase?",
    ],
  },
  {
    id: "react-reconciliation-keys",
    question:
      "How does React's reconciliation diffing algorithm work, and why do list keys matter so much for state and performance?",
    answer: `React reconciles trees in **O(n)** time using two heuristic assumptions: elements of **different types** produce completely different subtrees (destroying old state and DOM), and **\`key\` props** identify stable child instances across renders within a sibling list. When you omit \`key\` or use array indexes on dynamic lists that reorder, insert, or delete items, React pairs the wrong Fiber state (such as uncontrolled inputs or animations) with the wrong data item.

## The two O(n) heuristics

Comparing two arbitrary trees takes O(n^3) in the general case. React avoids that cost by comparing node-by-node at the same level:

1. **Different element type (\`<div>\` → \`<section>\` or \`<CardA />\` → \`<CardB />\`):** React unmounts the entire old subtree, runs all effect cleanups, discards component state, and mounts the new subtree from scratch.
2. **Same element type (\`<div className="a" />\` → \`<div className="b" />\`):** React keeps the underlying DOM node and Fiber instance, patching only changed attributes/styles and preserving child state.

## Why index keys break stateful lists

| Operation on \`[A, B, C]\` | With stable \`key={item.id}\` | With \`key={index}\` |
| --- | --- | --- |
| Prepend \`X\` → \`[X, A, B, C]\` | Mounts \`X\`; reuses \`A, B, C\` fibers | Mutates \`0,1,2\` props; mounts \`3\`; shifts state! |
| Delete \`A\` → \`[B, C]\` | Unmounts \`A\`; keeps \`B, C\` intact | Copies \`B,C\` onto \`0,1\`; unmounts \`2\` |
| Controlled/uncontrolled input | Text stays attached to right item | Input text jumps to wrong row |

Note that deliberately changing a \`key\` (for example \`<ProfileForm key={userId} />\`) is also a clean React idiom for resetting all internal state and effects when switching entities without writing manual reset \`useEffect\` calls.

## Common pitfalls

- Using \`Math.random()\` or \`crypto.randomUUID()\` inside \`render\` as a \`key\`, forcing React to unmount and remount every item on every single render.
- Using array index keys on sortable, filterable, or editable lists.
- Defining a component function *inside* another component (\`function Parent() { function Child() {} }\`), which creates a new component reference each render and makes React unmount/remount the subtree every time.

## Interview soundbite

**"React diffs in O(n) by element type and sibling \`key\`—stable unique keys preserve Fiber identity across reorders, whereas index or random keys corrupt state or destroy subtrees."**`,
    code: `import { useState } from "react";

type Task = { id: string; label: string };

export function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: "t1", label: "Write tests" },
    { id: "t2", label: "Review PR" },
  ]);

  const prependTask = () => {
    setTasks((prev) => [
      { id: \`t-\${Date.now()}\`, label: "Urgent fix" },
      ...prev,
    ]);
  };

  return (
    <div>
      <button onClick={prependTask}>Prepend</button>
      <ul>
        {tasks.map((task) => (
          // Stable domain id keeps each row's internal state attached to the right task
          <li key={task.id}>
            <span>{task.label}</span>
            <input defaultValue="" aria-label={\`Notes for \${task.label}\`} />
          </li>
        ))}
      </ul>
    </div>
  );
}`,
    codeLanguage: "tsx",
    explanation:
      "React achieves O(n) reconciliation via element-type matching and stable sibling keys; unstable or index keys misalign Fiber state on reorders and insertions.",
    followUpQuestions: [
      "When is using an array index as a key actually safe?",
      "How can you intentionally use key to reset a child component's state when a userId prop changes?",
      "Why does defining a component inside another component's render body destroy state on every render?",
    ],
  },
  {
    id: "react-strictmode-double-render",
    question:
      "Why does React StrictMode invoke components and effects twice in development, and what bugs is it designed to expose?",
    answer: `In development mode, \`<React.StrictMode>\` intentionally double-invokes pure functions (component renders, \`useState\`/\`useReducer\` initializers, and updater callbacks) and runs an extra **mount → cleanup → remount** cycle for \`useEffect\` and \`useLayoutEffect\`. In production builds, StrictMode checks are completely stripped and components render and mount once. Its purpose is to surface impure renders and missing effect cleanups early before Concurrent React or Fast Refresh exposes them in production.

## Two different double-invocations

1. **Double render (pure logic check):** Calling the component function and state updaters twice detects accidental mutations during render—for instance, pushing onto a prop array (\`items.push(total)\`) would duplicate items in dev, immediately signaling an impure render.
2. **Effect mount → cleanup → remount (resilience check):** Simulates a component unmounting and re-mounting (just like React's upcoming Activity / Offscreen features or route cache preservation). If your \`useEffect\` opens a WebSocket, adds a \`window\` listener, or fires a non-idempotent POST without returning a cleanup function or \`AbortController\`, the duplicate subscription or race condition becomes visible right away.

## How to handle common StrictMode surprises

| Symptom in dev | Root cause | Proper fix |
| --- | --- | --- |
| Duplicate WebSocket messages | Missing \`socket.close()\` in cleanup | Return cleanup closing or disconnecting |
| Duplicate \`fetch\` in Network tab | No \`AbortController\` or cache | Abort in cleanup or use TanStack Query / Server Component |
| Array prop grows twice | Mutating props/module state in render | Compute derived values with \`.map()\` / \`[...items]\` |
| Animation replays oddly | Effect doesn't reset style/timer | Cancel \`requestAnimationFrame\` / reset in cleanup |

## Common pitfalls

- Removing \`<StrictMode>\` from \`main.tsx\` to "fix" duplicate \`fetch\` calls instead of adding \`AbortController\` cleanup or deduplicated query caching.
- Suppressing duplicate effect logic with a \`hasFetchedRef = useRef(false)\` flag that skips cleanup—under real unmounts/remounts, React Fast Refresh, or Activity state preservation, that pattern breaks silently.
- Assuming double-invocation runs in production; it is strictly a development-only diagnostic, and React DevTools dims the second console log so you can distinguish verification runs from real re-renders.

## Interview soundbite

**"StrictMode double-renders pure functions and cycles effects through mount-cleanup-remount in development only, surfacing render impurities and missing cleanups before concurrent features hit production."**`,
    code: `import { useEffect, useState } from "react";

export function UserProfile({ userId }: { userId: string }) {
  const [name, setName] = useState("Loading...");

  useEffect(() => {
    const controller = new AbortController();

    fetch(\`/api/users/\${userId}\`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data: { name: string }) => setName(data.name))
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setName("Failed to load");
      });

    // StrictMode's simulated unmount triggers abort cleanly before remounting
    return () => controller.abort();
  }, [userId]);

  return <p>{name}</p>;
}`,
    codeLanguage: "tsx",
    explanation:
      "StrictMode double-invokes renders and cycles effects through cleanup in development to catch impure calculations and missing teardown logic.",
    followUpQuestions: [
      "Does StrictMode run double-rendering in production builds?",
      "Why is using a useRef flag to skip StrictMode's second effect run usually an anti-pattern?",
      "How does StrictMode prepare components for Fast Refresh and offscreen/concurrent rendering?",
    ],
  },
];

export const fundamentalsCMeta: Record<string, FrontendQuestionMeta> = {
  "react-render-vs-commit": {
    slug: "react-render-phase-vs-commit-phase",
    difficulty: "medium",
    priority: "very-high",
    tags: ["react", "render-phase", "commit-phase", "lifecycle"],
    relatedQuestionIds: [
      "react-fiber-architecture",
      "react-useeffect-vs-uselayouteffect",
      "react-virtual-dom-reconciliation",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["React 18", "React 19"],
  },
  "react-reconciliation-keys": {
    slug: "react-reconciliation-diffing-and-keys",
    difficulty: "medium",
    priority: "very-high",
    tags: ["react", "reconciliation", "keys", "diffing"],
    relatedQuestionIds: [
      "react-virtual-dom-reconciliation",
      "react-render-vs-commit",
      "react-jsx-transpilation",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["React 18", "React 19"],
  },
  "react-strictmode-double-render": {
    slug: "react-strictmode-double-invocation",
    difficulty: "easy",
    priority: "high",
    tags: ["react", "strictmode", "effects", "purity"],
    relatedQuestionIds: [
      "react-useeffect-lifecycle",
      "react-render-vs-commit",
      "react-data-fetching-race-conditions",
    ],
    estimatedReadMinutes: 4,
    frontendVersions: ["React 18", "React 19"],
  },
};

export const fundamentalsCVisualizations: Record<string, Diagram> = {
  "react-render-vs-commit": {
    type: "flow",
    title: "Render Phase vs Synchronous Commit Phase",
    direction: "horizontal",
    data: [
      { label: "1. Render Phase\nPure function calls + diff (interruptible)", color: "info" },
      { label: "2. Commit: Mutation\nApply DOM inserts, updates, deletes", color: "primary" },
      { label: "3. Commit: Layout\nAttach refs + run useLayoutEffect", color: "warning" },
      { label: "4. Browser Paint\nPixels drawn to screen", color: "accent" },
      { label: "5. Passive Effects\nRun useEffect cleanups & setups", color: "success" },
    ],
  },
  "react-reconciliation-keys": {
    type: "table-visual",
    title: "How React Matches Fiber Identity",
    data: [
      {
        label: "Different Element Type",
        color: "warning",
        children: [
          { label: "Destroys old DOM + Fiber state" },
          { label: "Mounts fresh subtree from scratch" },
        ],
      },
      {
        label: "Same Type + Stable Key",
        color: "success",
        children: [
          { label: "Preserves Fiber state and DOM node" },
          { label: "Patches changed attributes only" },
        ],
      },
      {
        label: "Index Key on Reorder",
        color: "accent",
        children: [
          { label: "Pairs old state with wrong shifted item" },
          { label: "Corrupts uncontrolled inputs & focus" },
        ],
      },
    ],
  },
  "react-strictmode-double-render": {
    type: "flow",
    title: "StrictMode Development Verification Cycle",
    direction: "horizontal",
    data: [
      { label: "Render #1 & #2\nCatches impure mutations", color: "info" },
      { label: "Effect Mount\nStarts subscription / fetch", color: "primary" },
      { label: "Simulated Cleanup\nVerifies abort / unsubscribe", color: "warning" },
      { label: "Effect Remount\nConfirms idempotent setup", color: "success" },
    ],
  },
};
