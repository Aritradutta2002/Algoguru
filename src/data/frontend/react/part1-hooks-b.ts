import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewQuestion } from "../types";

export const hooksBQuestions: InterviewQuestion[] = [
  {
    id: "react-useeffect-vs-uselayouteffect",
    question:
      "What is the difference between useEffect and useLayoutEffect, and when do you need the latter?",
    answer: `Both hooks share the same signature, dependency semantics, and cleanup behavior; only **timing** differs. \`useLayoutEffect\` runs synchronously after React mutates the DOM but **before the browser paints**, blocking paint until it finishes. \`useEffect\` runs **after paint**, so it does not block the frame. Use \`useLayoutEffect\` only for layout measurement or visual synchronization that would otherwise flicker; default to \`useEffect\`.

## The timeline difference

After React finishes rendering and commits DOM mutations, the browser is about to paint. React flushes \`useLayoutEffect\` setups at that moment, synchronously. If a layout effect calls a state setter, React processes that update and re-renders synchronously before the browser paints, so the user only sees the final frame. Then paints, then \`useEffect\` setups run asynchronously after that.

Both hooks clean up before the next setup and on unmount, and both are double-invoked in development StrictMode.

| Aspect | useEffect | useLayoutEffect |
| --- | --- | --- |
| When setup runs | After paint, usually asynchronously | After DOM mutation, before paint |
| Blocks paint | No | Yes |
| Best for | Data fetching, subscriptions, timers, analytics | Layout measurement, tooltip placement, scroll sync |
| Flicker risk | Measurement-driven UI can flash once | No flash; re-render happens before paint |
| Server rendering | Does not run on the server, safe | Triggers a warning, there is no layout to measure |
| Cost of slow work | Delays only the effect | Delays the entire frame and causes jank |

## When to use useLayoutEffect

Reach for it when the browser would otherwise paint something the user can see as wrong for one frame:

- Measuring elements with \`getBoundingClientRect\` or \`scrollHeight\` to position tooltips, popovers, or dropdowns.
- Auto-sizing a textarea or virtualizing rows based on real layout.
- Restoring or adjusting scroll position before the frame is shown.
- Synchronously reading a DOM property and re-rendering to avoid a visible jump.

Keep layout effects fast. Reading layout forces the browser to compute styles, and interleaving reads and writes repeatedly causes layout thrashing.

## When to use useEffect

Use \`useEffect\` for everything that does not need to finish before paint: network requests, event subscriptions, timers, logging, and syncing with non-React widgets. It is the safe default, and it is the only option that behaves sanely during server rendering.

## Example walkthrough

A tooltip starts with an unknown horizontal offset. With \`useLayoutEffect\`, React measures the trigger and tooltip width right after commit, sets the offset, and re-renders before the browser paints, so the tooltip appears centered. With \`useEffect\`, the browser would first paint the tooltip at its fallback position and only then jump it into place, producing a visible flicker. Data fetching in a layout effect would block the first paint for no visual benefit.

## Common pitfalls

- **Using useLayoutEffect for fetching or subscriptions**: it delays painting without any layout reason.
- **Measuring in useEffect and accepting the flash**: tooltips and popovers visibly jump.
- **Forgetting SSR**: \`useLayoutEffect\` warns on the server because no layout exists. For shared components, either use \`useEffect\` or an isomorphic hook that falls back to \`useEffect\` on the server.
- **Assuming useEffect always runs after paint**: React may run effects before paint for discrete events like clicks, so do not rely on the exact boundary for visual correctness.

## Interview soundbite

**useLayoutEffect runs synchronously between DOM commit and paint so measurements can update the UI without flicker; useEffect runs after paint and is the default for non-visual side effects.**`,
    code: `import { useLayoutEffect, useRef, useState } from "react";

export function Tooltip({ label }: { label: string }) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [left, setLeft] = useState(0);

  // Runs after DOM mutation but BEFORE paint, so the centered position
  // is committed without the user ever seeing the initial position.
  useLayoutEffect(() => {
    const trigger = triggerRef.current;
    const tooltip = tooltipRef.current;
    if (!trigger || !tooltip) return;

    const triggerRect = trigger.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();
    setLeft(triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2);
  }, [label]);

  return (
    <div>
      <button ref={triggerRef}>Info</button>
      <div
        ref={tooltipRef}
        role="tooltip"
        style={{ position: "fixed", top: 0, left }}
      >
        {label}
      </div>
    </div>
  );
}`,
    codeLanguage: "tsx",
    explanation:
      "useLayoutEffect runs synchronously after DOM mutations and before paint for flicker-free layout measurement, while useEffect runs after paint and is the default for external side effects.",
    followUpQuestions: [
      "Why does useLayoutEffect warn during server-side rendering?",
      "What happens if a layout effect calls setState?",
      "How would you write an isomorphic layout effect hook?",
      "When can React run useEffect before the browser paints?",
    ],
  },
  {
    id: "react-usememo-usecallback",
    question:
      "When should you use useMemo and useCallback, and when should you avoid them?",
    answer: `\`useMemo\` caches the **result** of a computation between renders, and \`useCallback\` caches a **function's identity\`; both recompute only when a dependency changes by \`Object.is\`. They are performance optimizations, not correctness guarantees, because React may discard cached values. Use them for genuinely expensive computations or referential stability that actually matters, and skip blanket memoization, especially when the React Compiler handles it automatically.

## What each hook actually does

- \`useMemo(() => compute(a, b), [a, b])\` runs the factory during render and stores its return value. On later renders it returns the cached value until \`a\` or \`b\` changes.
- \`useCallback((x) => a + x, [a])\` is equivalent to \`useMemo(() => fn, [a])\`. It caches the function reference, not the function's return value.
- Both factories must be pure, and both are invisible to React's semantics: documentation says memo is a performance hint, and React may throw away the cache, for example when a component is hidden and shown again.

## When they genuinely help

1. **Measurably expensive derived work**: sorting or filtering thousands of rows, heavy parsing, layout calculations, geometry for charts.
2. **Memoized children**: passing a stable callback to a child wrapped in \`React.memo\`. Without stable props, the child re-renders anyway and the callback memoization is wasted.
3. **Effect dependencies**: keeping an object, array, or callback stable when it is listed in a \`useEffect\` dependency array, so the effect does not re-run every render.
4. **Context values**: memoizing a provider's object value or callbacks so unrelated context consumers do not re-render.

## When to avoid them

- **Cheap work**: adding two numbers, formatting a short string, mapping a tiny array. The hook call, dependency comparison, and memory retention cost more than the computation.
- **Children that are not memoized**: memoizing \`onClick\` for a child that is not wrapped in \`memo\` changes nothing.
- **Blanket wrapping**: memoizing every function and object "just in case" adds noise and dependency bugs without measurable gains.
- **Correctness**: never rely on \`useMemo\` for semantic guarantees, such as avoiding a side effect or ensuring an object is never recreated.
- **False dependencies**: lying about dependencies to keep a reference stable creates stale closure bugs.

## The React Compiler

When enabled, the React Compiler analyzes components and automatically memoizes pure computations and function identities it can prove safe, which removes the need for most hand-written \`useMemo\` and \`useCallback\`. Manual hooks remain useful as escape hatches, for external libraries that compare identities, or where the compiler bails out.

| Hook / tool | What it caches | Typical trigger | Watch out for |
| --- | --- | --- | --- |
| \`useMemo\` | A computed value | Expensive derived data | Lying about dependencies |
| \`useCallback\` | A function reference | Memoized child or effect dep | Child not wrapped in \`memo\` |
| \`React.memo\` | A component's render output | Props stay shallow-equal | New object or JSX props each render |
| React Compiler | Automatically memoized values and functions | Pure code it can analyze | Opt-in build setup |

## Interview soundbite

**useMemo caches values and useCallback caches function identity, but both are hints: use them for expensive work or real referential stability, not as a reflex or a correctness tool.**`,
    code: `import { memo, useCallback, useMemo, useState } from "react";

type Row = { id: string; name: string; score: number };

// memo skips re-rendering when props are shallow-equal: stable onSelect matters.
const RankedRow = memo(function RankedRow({
  row,
  onSelect,
}: {
  row: Row;
  onSelect: (id: string) => void;
}) {
  return (
    <li>
      <button onClick={() => onSelect(row.id)}>
        {row.name} ({row.score})
      </button>
    </li>
  );
});

export function RankedList({ rows }: { rows: Row[] }) {
  const [query, setQuery] = useState("");

  // Expensive filter + sort: skipped when unrelated state changes.
  const visible = useMemo(() => {
    return rows
      .filter((r) => r.name.toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => b.score - a.score);
  }, [rows, query]);

  // Stable identity so memoized rows do not re-render on every keystroke.
  const handleSelect = useCallback((id: string) => {
    console.log("selected", id);
  }, []);

  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <ul>
        {visible.map((row) => (
          <RankedRow key={row.id} row={row} onSelect={handleSelect} />
        ))}
      </ul>
    </div>
  );
}`,
    codeLanguage: "tsx",
    explanation:
      "useMemo caches computed values and useCallback caches function identity, and both should be applied only where expensive work or prop/effect stability measurably matters.",
    followUpQuestions: [
      "Why can React discard a useMemo cache, and what does that imply for correctness?",
      "Why is useCallback useless if the child is not wrapped in React.memo?",
      "How does the React Compiler reduce the need for manual memoization?",
      "How can useMemo help when providing a context value?",
    ],
  },
  {
    id: "react-useref-ref-forwarding",
    question:
      "How does useRef work, how do you pass refs to components, and what changed in React 19?",
    answer: `\`useRef(initialValue)\` returns a mutable object, \`{ current: initialValue }\`, that keeps the same identity for the component's entire lifetime. Updating \`current\` does not trigger a re-render, so refs are for values that should not drive UI: DOM nodes, timer IDs, previous values, and third-party instances. React 19 lets function components receive \`ref\` as a regular prop, so \`forwardRef\` is no longer needed; \`useImperativeHandle\` customizes what a parent's ref exposes.

## Ref vs state

\`useRef\` is essentially a box you can read and write between renders. It is created once; the initial value is ignored on later renders. The trade-off follows directly: because mutating \`current\` schedules no render, it cannot replace state for anything shown on screen.

| Aspect | useRef | useState |
| --- | --- | --- |
| Stored value | Mutable \`{ current }\` object | Immutable snapshot per render |
| Identity across renders | Same object every render | New value when updated |
| Changing it triggers render | No | Yes, via setter |
| Safe during render | Avoid reading/writing, except lazy init | Yes |
| Typical use | DOM nodes, timers, previous value | Data that drives UI |

## DOM refs and passing refs to components

\`const inputRef = useRef<HTMLInputElement>(null)\` with \`<input ref={inputRef} />\` makes React assign the DOM node to \`current\` after commit and reset it to \`null\` on unmount. On the first render it is still \`null\`, so access it in effects or event handlers.

Function components have no instance, so historically you had to wrap them in \`forwardRef((props, ref) => ...)\` to accept a ref. In React 19, \`ref\` is simply a prop: \`function Input({ ref, ...props }) { ... }\`. \`forwardRef\` still works but is no longer necessary and codemods can remove it. React 19 also allows ref callbacks to return cleanup functions and re-runs ref callbacks in development StrictMode to verify cleanup.

## useImperativeHandle

When a parent should not get the raw DOM node, use \`useImperativeHandle(ref, () => ({ focus, clear }), deps)\` inside the child. This exposes a small, intentional imperative API instead of leaking the whole element. Use it sparingly for focus management, scroll control, animations, or media playback; declarative props are preferable whenever they work.

## Example walkthrough

A \`SearchBar\` holds \`useRef<SearchHandle>(null)\` and renders \`<SearchInput ref={searchRef} />\`. Inside \`SearchInput\`, an inner ref attaches to the real \`<input>\`, and \`useImperativeHandle\` exposes only \`focus()\` and \`clear()\`. Clicking the parent's buttons calls those methods imperatively, while normal typing still flows through events.

## Common pitfalls

- **Expecting ref changes to re-render**: storing visible data in \`ref.current\` yields a stale UI.
- **Reading or writing refs during render**: this breaks purity; React's lint rules and Compiler flag it. The one safe pattern is lazy initialization like \`if (ref.current === null) ref.current = new Thing()\`.
- **Using ref for state**: if the value affects JSX, it belongs in state.
- **Reaching for forwardRef out of habit in React 19**: it still works, but plain \`ref\` props are simpler.
- **Forgetting null checks**: refs can be \`null\` before commit and after unmount.

## Interview soundbite

**useRef is a persistent, mutable box whose changes never trigger renders, and React 19 turns ref into an ordinary prop for function components while useImperativeHandle limits what a child exposes.**`,
    code: `import { useImperativeHandle, useRef, type Ref } from "react";

type SearchHandle = {
  focus: () => void;
  clear: () => void;
};

// React 19: ref is a normal prop, so no forwardRef wrapper is needed.
function SearchInput({ ref }: { ref?: Ref<SearchHandle> }) {
  const inputRef = useRef<HTMLInputElement>(null);

  // Expose a narrow imperative API instead of the raw DOM node.
  useImperativeHandle(
    ref,
    () => ({
      focus: () => inputRef.current?.focus(),
      clear: () => {
        if (inputRef.current) inputRef.current.value = "";
      },
    }),
    []
  );

  return <input ref={inputRef} placeholder="Search..." />;
}

export function SearchBar() {
  // Same handle object persists across every render of SearchBar.
  const searchRef = useRef<SearchHandle>(null);

  return (
    <div>
      <SearchInput ref={searchRef} />
      <button onClick={() => searchRef.current?.focus()}>Focus</button>
      <button onClick={() => searchRef.current?.clear()}>Clear</button>
    </div>
  );
}`,
    codeLanguage: "tsx",
    explanation:
      "useRef holds a stable mutable object that does not trigger renders, React 19 passes ref as a regular prop, and useImperativeHandle lets a child expose a controlled imperative API.",
    followUpQuestions: [
      "Why is reading ref.current during render discouraged?",
      "What is a legitimate use of useImperativeHandle?",
      "How do ref callbacks differ from ref objects, especially with cleanup in React 19?",
      "When do you still need forwardRef in a React 19 codebase?",
    ],
  },
];

export const hooksBMeta: Record<string, FrontendQuestionMeta> = {
  "react-useeffect-vs-uselayouteffect": {
    slug: "useeffect-vs-uselayouteffect",
    difficulty: "medium",
    priority: "high",
    tags: ["react", "hooks", "useeffect", "uselayouteffect", "timing"],
    relatedQuestionIds: [
      "react-useeffect-lifecycle",
      "react-render-vs-commit",
      "react-strictmode-double-render",
    ],
    estimatedReadMinutes: 4,
    frontendVersions: ["React 18", "React 19"],
  },
  "react-usememo-usecallback": {
    slug: "usememo-usecallback-compiler",
    difficulty: "medium",
    priority: "high",
    tags: ["react", "hooks", "usememo", "usecallback", "performance"],
    relatedQuestionIds: [
      "react-context-rerenders",
      "react-custom-hooks-usereducer",
      "react-render-vs-commit",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["React 18", "React 19"],
  },
  "react-useref-ref-forwarding": {
    slug: "useref-ref-forwarding-imperative",
    difficulty: "hard",
    priority: "high",
    tags: ["react", "hooks", "useref", "refs", "react-19"],
    relatedQuestionIds: [
      "react-controlled-vs-uncontrolled",
      "react-render-vs-commit",
      "react-usestate-batching",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["React 18", "React 19"],
  },
};

export const hooksBVisualizations: Record<string, Diagram> = {
  "react-useeffect-vs-uselayouteffect": {
    type: "flow",
    title: "Commit, layout effects, paint, then passive effects",
    direction: "horizontal",
    data: [
      {
        label: "Render\ncomponent computes JSX",
        color: "primary",
      },
      {
        label: "Commit\nDOM mutations applied",
        color: "info",
      },
      {
        label: "useLayoutEffect\nsync before paint; setState re-renders before paint",
        color: "warning",
      },
      {
        label: "Browser paint\nuser sees final frame without flicker",
        color: "success",
      },
      {
        label: "useEffect\nafter paint; non-blocking subscriptions and fetches",
        color: "accent",
      },
    ],
  },
  "react-usememo-usecallback": {
    type: "table-visual",
    title: "Memoization tools: what each one buys you",
    data: [
      {
        label: "useMemo — caches a computed value, recomputes when deps change",
        color: "primary",
      },
      {
        label: "useCallback — caches a function's identity, not its return value",
        color: "info",
      },
      {
        label: "Worth it — expensive computation, memoized child, effect dep, context value",
        color: "success",
      },
      {
        label: "Skip it — cheap work, unmemoized children, blanket wrapping",
        color: "warning",
      },
      {
        label: "React Compiler — automatic memoization when enabled; manual hooks remain escape hatches",
        color: "accent",
      },
    ],
  },
  "react-useref-ref-forwarding": {
    type: "flow",
    title: "useRef lifetime and ref passing in React 19",
    direction: "horizontal",
    data: [
      {
        label: "First render\nuseRef(initial) creates { current: initial }",
        color: "primary",
      },
      {
        label: "Stored on the Fiber\nsame ref object returned on every render",
        color: "info",
      },
      {
        label: "Mutation\nref.current = node; no re-render scheduled",
        color: "warning",
      },
      {
        label: "React 19 ref prop\nfunction components receive ref directly, no forwardRef",
        color: "accent",
      },
      {
        label: "useImperativeHandle\nchild exposes focus() and clear() to the parent",
        color: "success",
      },
    ],
  },
};
