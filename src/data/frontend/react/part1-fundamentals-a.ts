import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewQuestion } from "../types";

export const fundamentalsAQuestions: InterviewQuestion[] = [
  {
    id: "react-what-is-react-declarative",
    question: "What is React, and what does it mean to say that it is declarative?",
    answer: `React is a JavaScript library for building user interfaces from reusable, self-contained components. It is **declarative**: you describe what the UI should look like for a given state, and React figures out how to update the DOM to match. You stop writing step-by-step DOM mutations and instead reason in terms of state, props, and pure render logic.

## The core mental model

Think of a component as a function that maps data to UI: \`UI = f(state)\`. State lives inside components (or an external store), props flow down from parent to child, and events flow back up through callbacks. When state changes, React re-runs the affected components, compares the new element tree with the previous one during reconciliation, and commits only the necessary DOM updates. Your job shifts from "how do I mutate this node?" to "what state produces this screen?"

## What "declarative" actually changes

In imperative DOM code you manually select nodes, mutate text, toggle classes, and keep every branch in sync with your data. In React you return the markup for every possible state, and React keeps the DOM in sync for you.

| Concern | Imperative DOM | Declarative React |
| --- | --- | --- |
| Updating UI | \`el.textContent = ...\` by hand | Re-render from new state |
| Keeping views in sync | You remember every branch | React reconciles for you |
| Reuse | Functions and templates | Components with props and state |
| Bug source | Forgotten DOM updates | Stale or duplicated state |

This is also why React can target more than the browser DOM: React Native, react-three-fiber, and server rendering all reuse the same component model with a different renderer.

## Example walkthrough

A product list keeps \`query\` in state and computes \`visible\` during render. When the user types, \`setQuery\` schedules a render; the component runs again, filters the array, and returns a new list. React diffs the new list against the previous one and updates only the changed \`<li>\` elements, so there is no manual clearing or appending of nodes.

## Common pitfalls

- **Thinking in jQuery mode**: calling \`document.querySelector\` inside components and mutating nodes behind React's back.
- **Duplicating state**: storing a filtered or formatted copy in state instead of deriving it during render, which causes stale views.
- **Expecting updates immediately**: \`setState\` schedules a render; the state variable keeps its current snapshot until the next render.
- **Confusing library with framework**: React's core is rendering and state; routing, data fetching, and metadata are add-ons or framework concerns such as Next.js.
- **Mutating state in place**: changing an object or array without creating a new reference skips renders and breaks memoization.

## Best practices

- Start by modelling state as the minimal source of truth, then derive everything else while rendering.
- Keep component functions pure; put side effects in event handlers or \`useEffect\` for external systems.
- Lift state only as high as the closest common parent that needs it, and pass callbacks down.
- Think in snapshots: each render sees a fixed set of props and state values.

## Interview soundbite

**React is a declarative UI library where components are functions from state and props to UI, and React reconciles the result into minimal DOM updates for you.**`,
    code: `import { useState } from "react";

type Product = { id: string; name: string; price: number; inStock: boolean };

// Declarative: the UI is a pure function of props + state.
export function ProductList({ products }: { products: Product[] }) {
  const [query, setQuery] = useState("");

  // Derived data is computed during render, never stored as extra state.
  const visible = products.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <section>
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search products"
      />
      <p>{visible.length} of {products.length} products</p>
      <ul>
        {visible.map((p) => (
          <li key={p.id}>
            {p.name} - {p.inStock ? "In stock" : "Sold out"}
          </li>
        ))}
      </ul>
    </section>
  );
}`,
    codeLanguage: "tsx",
    explanation:
      "React lets you describe the UI for a given state and handles the DOM updates through reconciliation, so you manage data rather than manual mutations.",
    followUpQuestions: [
      "What is the difference between a library and a framework, and where does React sit?",
      "How does unidirectional data flow work between parent and child components?",
      "What happens when you mutate state directly instead of returning a new value?",
      "When would you reach for an external state store instead of component state?",
    ],
  },
  {
    id: "react-jsx-transpilation",
    question: "How does JSX work under the hood, and what does it compile to?",
    answer: `JSX is syntactic sugar for JavaScript function calls that create React elements. Your build tool, such as SWC, Babel, or TypeScript's \`jsx\` transform, converts JSX tags into calls to the JSX runtime before the browser ever sees them. A React element is just an immutable description of UI, not a DOM node.

## JSX is syntax, not a template language

Despite looking like HTML, JSX is closer to JavaScript expressions. Anything inside \`{}\` is evaluated as a normal expression, and the result becomes a child or a prop. Because of that:

- Attributes are camelCase (\`className\`, \`onClick\`, \`tabIndex\`) because they map to DOM property names.
- \`style\` takes an object, such as \`style={{ marginTop: 8 }}\`, not a CSS string.
- A component must return a single value, so wrap adjacent elements in a fragment (\`<>...</>\`).
- Tags starting with a lowercase letter become host strings (\`"div"\`), while capitalized names refer to components in scope (\`<Card />\` becomes a reference to the \`Card\` variable).

## What the compiler emits

With the classic runtime, \`<Button color="blue">Go</Button>\` becomes \`React.createElement(Button, { color: "blue" }, "Go")\`. Since React 17, the automatic runtime is the default and imports helpers directly:

| Runtime | Compiler output | Notes |
| --- | --- | --- |
| Classic | \`createElement(type, props, ...children)\` | Needs \`React\` in scope |
| Automatic | \`jsx(type, props)\` or \`jsxs(type, props)\` | No default React import needed |
| Element result | Plain object with \`type\`, \`key\`, \`props\` | A blueprint, not a DOM node |

Static children are passed inside \`props.children\`, which is why you can access \`props.children\` inside components. React later uses the element type and props during rendering to update the real DOM.

## Keys and children

When you render a list, each element needs a \`key\` so React can match items across renders. In compiled code the key sits on the element's props object, but React strips it and never passes it to the child component. If you need the value inside the child, pass a separate prop such as \`id\`.

## Common pitfalls

- **Importing React needlessly** in React 17+ with the automatic runtime, though the new JSX transform makes old imports harmless.
- **Using HTML attribute names** like \`class\`, \`for\`, or \`onclick\`, which produce warnings or misbehave.
- **Spreading unknown props** onto DOM nodes, which can leak attributes or trigger warnings.
- **Forgetting keys or using array indexes** for dynamic lists, which breaks identity during reorder.
- **Injecting raw HTML with \`dangerouslySetInnerHTML\`**: JSX escapes values by default, which is a core XSS protection you give up when you bypass it.

## Best practices

- Treat elements as values: store them in variables, return them from helpers, and pass them as props.
- Enable \`"jsx": "react-jsx"\` in TypeScript and let your bundler handle the transform; never ship JSX to the browser.
- Keep render logic expression-oriented and small, extracting components instead of building giant inline ternaries.

## Interview soundbite

**JSX is compiler sugar for element factory calls; the result is a lightweight object tree that React reconciles into DOM updates.**`,
    code: `// You write JSX like this:
function Welcome({ name }: { name: string }) {
  return (
    <section className="card">
      <h1>Hello, {name}!</h1>
      <button disabled>Soon</button>
    </section>
  );
}

// The automatic JSX runtime compiles it to roughly this:
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";

function CompiledWelcome({ name }: { name: string }) {
  return _jsxs("section", {
    className: "card",
    children: [
      _jsx("h1", { children: ["Hello, ", name, "!"] }),
      _jsx("button", { disabled: true, children: "Soon" }),
    ],
  });
}

// _jsx("h1", ...) returns a plain object: { type: "h1", key: null, props: {...} }`,
    codeLanguage: "jsx",
    explanation:
      "JSX compiles to element-factory calls whose returned objects describe the UI, and React (not the browser) turns those descriptions into DOM updates.",
    followUpQuestions: [
      "Why can't React elements be mutated after creation?",
      "What is the difference between a React element and a DOM node?",
      "Why does React strip the key prop from props?",
      "How does JSX protect against XSS by default, and when does that protection disappear?",
    ],
  },
  {
    id: "react-components-props-vs-state",
    question: "Explain React components, and contrast props with state.",
    answer: `A React component is a reusable function that receives **props** and returns UI. **Props** are read-only inputs owned by the parent, while **state** is memory owned by the component that persists across renders and triggers a re-render when updated. As a rule: props come from outside, state lives inside, and anything computable from either should be derived during render.

## Props: read-only inputs from the parent

Props are passed as attributes in JSX, such as \`<UserCard name="Ada" role="admin" />\`. React collects them into a single object, and the component must treat that object as immutable. A component never changes its own props; when the parent re-renders with different values, the child receives a fresh props snapshot. Props are also the primary composition mechanism: \`children\` lets parents pass arbitrary JSX into a component's layout.

## State: memory owned by the component

State is created with \`useState\` or \`useReducer\` and survives re-renders for the lifetime of that component instance. Calling a state setter does not mutate the current variable; it schedules another render with a new snapshot. Because React identifies state by component position in the tree, unmounting a component destroys its state.

| Aspect | Props | State |
| --- | --- | --- |
| Owner | Parent component | The component itself |
| Mutability | Read-only for the child | Updated through setters/dispatch |
| Persistence | Replaced on every parent render | Persists across re-renders |
| Triggers render | When the parent re-renders | When the setter produces a change |
| Typical use | Data, callbacks, configuration | User input, toggles, local UI flags |

## Example walkthrough

A \`UserCard\` receives a \`user\` prop and owns an \`expanded\` state flag. Clicking a button calls \`setExpanded\`, which re-renders that component and toggles the details section. The user data still comes from the parent, so any change in the parent's data flows down as new props.

## Common pitfalls

- **Copying props into state**: \`useState(props.user)\` freezes the initial value and then goes stale when the prop changes. Read the prop directly instead.
- **Mutating props or state**: \`user.name = "x"\` changes shared data without a new reference, so React may not re-render and memoized components miss the change.
- **Derived state**: storing \`fullName\` in state when it can be computed from \`first\` and \`last\` invites inconsistency.
- **Passing too many props**: long prop lists usually signal that the component should be split or receive \`children\`.
- **Forgetting that state is local**: two sibling instances of the same component each get their own state; lift it up when they need to share.

## Best practices

- Keep state minimal and local; lift it to the nearest common ancestor only when multiple components need it.
- Compute derived values inline during render, or use \`useMemo\` only when the computation is genuinely expensive.
- Keep components pure: same props and state in, same JSX out, with no side effects during render.
- Use the \`children\` prop for layout components so they stay reusable and decoupled.

## Interview soundbite

**Props are immutable data flowing down from a parent, state is component-owned memory that schedules renders, and derived values should not be stored in either.**`,
    code: `import { useState } from "react";

type UserCardProps = {
  name: string;
  email: string;
  role: "admin" | "member";
};

// Props arrive from the parent and must never be mutated.
export function UserCard({ name, email, role }: UserCardProps) {
  // State is private to this component instance.
  const [expanded, setExpanded] = useState(false);

  // Derived value: computed on every render, not stored in state.
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <article>
      <h3>{name} ({initials})</h3>
      <p>Role: {role}</p>
      <button onClick={() => setExpanded((open) => !open)}>
        {expanded ? "Hide details" : "Show details"}
      </button>
      {expanded && <p>Contact: {email}</p>}
    </article>
  );
}`,
    codeLanguage: "tsx",
    explanation:
      "Props are read-only inputs from the parent, state is component-owned memory that persists across renders, and anything derivable from them belongs in render logic.",
    followUpQuestions: [
      "When would you lift state up or use a reducer?",
      "Why does deriving state go wrong when it is stored in useState?",
      "What happens to state when React unmounts and remounts a component?",
      "How does passing children differ from passing a config object as props?",
    ],
  },
];

export const fundamentalsAMeta: Record<string, FrontendQuestionMeta> = {
  "react-what-is-react-declarative": {
    slug: "what-is-react-declarative-ui",
    difficulty: "easy",
    priority: "high",
    tags: ["react", "fundamentals", "declarative-ui"],
    relatedQuestionIds: [
      "react-components-props-vs-state",
      "react-virtual-dom-reconciliation",
      "react-render-vs-commit",
    ],
    estimatedReadMinutes: 4,
    frontendVersions: ["React 18", "React 19"],
  },
  "react-jsx-transpilation": {
    slug: "jsx-transpilation-under-the-hood",
    difficulty: "easy",
    priority: "medium",
    tags: ["react", "jsx", "transpilation", "elements"],
    relatedQuestionIds: [
      "react-what-is-react-declarative",
      "react-components-props-vs-state",
      "react-reconciliation-keys",
    ],
    estimatedReadMinutes: 4,
    frontendVersions: ["React 18", "React 19"],
  },
  "react-components-props-vs-state": {
    slug: "components-props-vs-state",
    difficulty: "easy",
    priority: "very-high",
    tags: ["react", "components", "props", "state"],
    relatedQuestionIds: [
      "react-what-is-react-declarative",
      "react-usestate-batching",
      "react-controlled-vs-uncontrolled",
    ],
    estimatedReadMinutes: 4,
    frontendVersions: ["React 18", "React 19"],
  },
};

export const fundamentalsAVisualizations: Record<string, Diagram> = {
  "react-what-is-react-declarative": {
    type: "table-visual",
    title: "Imperative DOM vs declarative React",
    data: [
      {
        label: "Imperative DOM — step-by-step mutations",
        color: "warning",
      },
      {
        label: "Declarative React — describe UI for each state",
        color: "primary",
      },
      {
        label: "Your job — model state, return UI for every branch",
        color: "info",
      },
      {
        label: "React's job — reconcile the element tree into DOM updates",
        color: "success",
      },
      {
        label: "Same model everywhere — browser DOM, native, server rendering",
        color: "accent",
      },
    ],
  },
  "react-jsx-transpilation": {
    type: "flow",
    title: "From JSX source to DOM updates",
    direction: "horizontal",
    data: [
      {
        label: "JSX source\n<Card title='Hi'>Body</Card>",
        color: "primary",
      },
      {
        label: "Compiler\nSWC, Babel, or TypeScript",
        color: "info",
      },
      {
        label: "Element factory\njsx(Card, { title, children })",
        color: "accent",
      },
      {
        label: "React element\ntype, key, props object",
        color: "success",
      },
      {
        label: "Renderer\nreconciles into real DOM nodes",
        color: "muted",
      },
    ],
  },
  "react-components-props-vs-state": {
    type: "layers",
    title: "A component's inputs and output",
    data: [
      {
        label: "Props — read-only inputs passed from the parent",
        color: "info",
      },
      {
        label: "State — local memory that persists across renders",
        color: "primary",
      },
      {
        label: "Render — pure function computing JSX from props and state",
        color: "accent",
      },
      {
        label: "Output — element tree committed to the DOM",
        color: "success",
      },
    ],
  },
};
