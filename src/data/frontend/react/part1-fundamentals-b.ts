import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewQuestion } from "../types";

export const fundamentalsBQuestions: InterviewQuestion[] = [
  {
    id: "react-virtual-dom-reconciliation",
    question:
      "What problem does the virtual DOM solve, and is it actually faster than direct DOM manipulation?",
    answer: `The "virtual DOM" is a lightweight JavaScript description of the UI: the tree of React elements your components return. When state changes, React builds a new element tree and **reconciles** it against the previous tree (represented internally as Fiber nodes) to compute the minimal DOM mutations, then commits them. It is the mechanism behind the declarative model, not a guarantee of raw speed.

## What the virtual DOM really means in React

A React element is a plain object such as \`{ type: "li", key: "a1", props: { children: "Milk" } }\`. Rendering a component produces a new element tree. React compares that tree to the previous one by type and key, decides which DOM nodes to update, create, or remove, and applies those changes in the commit phase. Since React 16, the comparison happens on the Fiber tree rather than on two plain virtual DOM trees, which is what enables interruptible rendering.

## Why React uses it

Without a diffing layer, every feature would have to manually keep the DOM in sync with application data. The virtual DOM gives React three things:

- **A declarative programming model**: you return the UI for the current state and React handles synchronization.
- **A renderer-independent abstraction**: the same component model targets the browser DOM, React Native views, PDFs, or canvases.
- **A place to batch and schedule work**: React can build trees, prioritize urgent updates, and skip subtrees that did not change.

## Is the virtual DOM faster?

Not inherently. Direct DOM operations are fast; the real cost in hand-written code is developer time and bugs from missed updates. React adds overhead from building elements, diffing, and allocating memory, but it avoids expensive layout thrashing by batching DOM writes.

| Approach | Work per update | Main strength |
| --- | --- | --- |
| Hand-written DOM | You issue each mutation | Zero diffing overhead |
| React reconciliation | Build elements, diff Fiber tree, commit patches | Predictable declarative UI |
| Fine-grained signals | Dependencies update bound nodes directly | Less component re-render work |

For typical apps React is fast enough; when it is not, the usual fixes are better component structure, keys, code splitting, or memoization rather than blaming the virtual DOM.

## Example walkthrough

A todo list renders three items. Adding a fourth item produces a new element tree with one extra \`<li>\`. React walks the children, sees the first three keys match existing fibers, reuses their DOM nodes, and only appends the new one. If the items had no keys and were inserted at the front, React would compare by index and update text in existing nodes instead of reusing identities correctly.

## Common pitfalls

- **Believing the virtual DOM is always faster than manual DOM code**: for tiny, isolated updates direct DOM can win.
- **Assuming a re-render equals a DOM rewrite**: React may run your component but commit no DOM changes at all.
- **Ignoring keys**: identity bugs during reorder break the very diffing the virtual DOM depends on.
- **Overusing \`React.memo\`**: diffing is usually cheap; premature memoization adds comparison and complexity.
- **Confusing element trees with Fiber trees**: elements are recreated each render; fibers are the persistent internal representation.

## Interview soundbite

**The virtual DOM is React's declarative abstraction: a cheap element tree that gets diffed against the Fiber tree so only minimal DOM mutations are committed — usually fast enough, not magically faster than hand-tuned DOM code.**`,
    code: `import { useState } from "react";

type Todo = { id: string; text: string; done: boolean };

// Each render returns a fresh element tree; React diffs it against
// the previous tree and commits only the changed DOM nodes.
export function TodoList({ initial }: { initial: Todo[] }) {
  const [todos, setTodos] = useState(initial);

  function addTodo() {
    // New array + new object: React can see exactly what changed.
    setTodos((prev) => [
      ...prev,
      { id: crypto.randomUUID(), text: "New task", done: false },
    ]);
  }

  return (
    <section>
      <button onClick={addTodo}>Add task</button>
      <ul>
        {todos.map((todo) => (
          // Stable key lets React reuse the right <li> when items move.
          <li key={todo.id}>
            {todo.text} {todo.done ? "(done)" : ""}
          </li>
        ))}
      </ul>
    </section>
  );
}`,
    codeLanguage: "tsx",
    explanation:
      "The virtual DOM is an element-tree abstraction that React diffs against its Fiber tree to commit minimal DOM updates, trading some overhead for a declarative, renderer-agnostic programming model.",
    followUpQuestions: [
      "How does React's reconciliation algorithm decide when to unmount a subtree?",
      "Why did React move from a virtual DOM to the Fiber architecture?",
      "How do signals or fine-grained reactivity systems differ from React's diffing model?",
      "What does it mean that a component rendered but React committed nothing?",
    ],
  },
  {
    id: "react-controlled-vs-uncontrolled",
    question:
      "Compare controlled and uncontrolled components in React. When would you choose each?",
    answer: `A **controlled** input takes its value from React state and reports every change through \`onChange\`, so React is the single source of truth. An **uncontrolled** input keeps its value in the DOM, usually starts with \`defaultValue\`, and you read it on submit via \`FormData\` or a ref. Controlled inputs fit dynamic validation and formatting; uncontrolled inputs fit simple forms, file uploads, and integration with non-React code.

## Controlled components

With \`value={email}\` and \`onChange={(e) => setEmail(e.target.value)}\`, every keystroke goes through your state. The rendered value is always the state you set, which makes it easy to enforce uppercase text, show inline validation, disable the submit button, or reset the field programmatically.

The cost is a re-render on every keystroke for the state-owning component and its non-memoized children, plus boilerplate for each field. For large forms, isolate each field in its own component or use a form library so one keystroke does not re-render the whole page.

## Uncontrolled components

With \`defaultValue="Ada"\`, the DOM keeps the current value; React only sets the initial value. On submit you read values from the form element with \`new FormData(event.currentTarget)\` or from a ref. This is less code, avoids re-renders while typing, and integrates cleanly with libraries that expect to own the input, such as rich text editors or masked input widgets.

| Aspect | Controlled | Uncontrolled |
| --- | --- | --- |
| Source of truth | React state | The DOM |
| Typical props | \`value\` + \`onChange\` | \`defaultValue\` or none |
| Re-renders while typing | Yes, on every change | No |
| Live validation and formatting | Simple and predictable | Awkward, requires listeners |
| File inputs | Not supported, files cannot be set | The only supported way |
| Reading at submit | State is already available | \`FormData\` or refs |

## React 19: forms and refs

React 19 makes uncontrolled forms more ergonomic with Actions: \`<form action={...}>\` receives the submitted \`FormData\` automatically, \`useActionState\` gives you pending and error state, and \`useFormStatus\` reports submission state in child components. Reset logic can rely on the form being reset after an action. React 19 also lets function components receive \`ref\` as a regular prop, and React 19 supports richer reset APIs (\`form.reset()\` works naturally with defaultValues), which makes hybrid approaches practical: controlled for fields that need live UX, uncontrolled for the rest.

## Example walkthrough

A signup form uses controlled \`email\` to validate format as the user types, while nickname and avatar are uncontrolled: nickname is read from \`FormData\` on submit and the file input is always uncontrolled because browsers forbid setting its value programmatically.

## Common pitfalls

- **Switching between controlled and uncontrolled**: starting with \`value={undefined}\` and later a string triggers a React warning. Always pass a defined value or use \`defaultValue\`.
- **\`value\` without \`onChange\`**: React renders a read-only field and warns; use \`readOnly\` explicitly if that is intentional.
- **Assuming state updates synchronously**: reading \`email\` inside the same handler still sees the old snapshot; read \`event.target.value\`.
- **Resetting with defaultValue**: changing \`defaultValue\` after mount does not update the DOM; change the \`key\` to remount or reset the form imperatively.

## Interview soundbite

**Controlled inputs make React state the source of truth for live, dynamic behavior; uncontrolled inputs leave the value in the DOM and read it on submit with FormData or refs.**`,
    code: `import { useState, type FormEvent } from "react";

export function SignupForm() {
  // Controlled: React state drives the input on every keystroke.
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);

  const invalid = touched && !email.includes("@");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Uncontrolled: read the DOM values directly from the form at submit time.
    const data = new FormData(event.currentTarget);
    console.log("email:", email);
    console.log("nickname:", data.get("nickname"));
    console.log("avatar:", data.get("avatar"));
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        onBlur={() => setTouched(true)}
      />
      {invalid && <p role="alert">Enter a valid email</p>}

      {/* Uncontrolled inputs: DOM owns the value, no re-render while typing. */}
      <input name="nickname" defaultValue="Ada" />
      <input name="avatar" type="file" accept="image/*" />

      <button type="submit" disabled={invalid}>Sign up</button>
    </form>
  );
}`,
    codeLanguage: "tsx",
    explanation:
      "Controlled inputs derive their value from React state for live validation and formatting, while uncontrolled inputs let the DOM own the value and are read on submit with FormData or refs.",
    followUpQuestions: [
      "How would you optimize a form with fifty controlled inputs?",
      "Why must file inputs be uncontrolled in React?",
      "How do Actions and useActionState change form handling in React 19?",
      "What causes the controlled to uncontrolled input warning, and how do you fix it?",
    ],
  },
];

export const fundamentalsBMeta: Record<string, FrontendQuestionMeta> = {
  "react-virtual-dom-reconciliation": {
    slug: "virtual-dom-and-reconciliation",
    difficulty: "medium",
    priority: "very-high",
    tags: ["react", "virtual-dom", "reconciliation", "rendering"],
    relatedQuestionIds: [
      "react-reconciliation-keys",
      "react-render-vs-commit",
      "react-fiber-architecture",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["React 18", "React 19"],
  },
  "react-controlled-vs-uncontrolled": {
    slug: "controlled-vs-uncontrolled-inputs",
    difficulty: "easy",
    priority: "very-high",
    tags: ["react", "forms", "controlled-components", "uncontrolled-components"],
    relatedQuestionIds: [
      "react-usestate-batching",
      "react-useref-ref-forwarding",
      "react-components-props-vs-state",
    ],
    estimatedReadMinutes: 4,
    frontendVersions: ["React 18", "React 19"],
  },
};

export const fundamentalsBVisualizations: Record<string, Diagram> = {
  "react-virtual-dom-reconciliation": {
    type: "flow",
    title: "What happens after a state update",
    direction: "vertical",
    data: [
      {
        label: "State change\nsetState or dispatch schedules work",
        color: "primary",
      },
      {
        label: "New element tree\ncomponent functions return fresh JSX",
        color: "info",
      },
      {
        label: "Reconcile\ncompare new elements with current Fiber tree",
        color: "accent",
      },
      {
        label: "Minimal mutation list\nupdate props, insert new nodes, remove stale ones",
        color: "warning",
      },
      {
        label: "Commit\nDOM patched once, then browser paints",
        color: "success",
      },
    ],
  },
  "react-controlled-vs-uncontrolled": {
    type: "table-visual",
    title: "Controlled vs uncontrolled inputs",
    data: [
      {
        label: "Controlled — value + onChange, React state is the source of truth",
        color: "primary",
      },
      {
        label: "Uncontrolled — defaultValue + DOM owns the value, read on submit",
        color: "info",
      },
      {
        label: "Controlled trade-off — re-renders per keystroke, easy live validation",
        color: "warning",
      },
      {
        label: "Uncontrolled trade-off — less code and no typing re-renders, code reads values later",
        color: "accent",
      },
      {
        label: "React 19 hybrid — form action + FormData alongside controlled fields",
        color: "success",
      },
    ],
  },
};
