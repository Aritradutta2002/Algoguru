import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "../types";

export const reactStateQuestions: InterviewTopic = {
  id: "react-state-data",
  title: "State Architecture & Data Fetching",
  icon: "🗃️",
  questions: [
    {
      id: "react-state-lifting-composition",
      question:
        "How do you decide between lifting state, component composition, and Context to avoid prop drilling?",
      answer: `Start with the simplest tool: keep state in the component that owns it, and lift it only to the closest common parent of the components that must stay in sync. If the only problem is that data travels through intermediate components that never use it, restructure with composition — pass JSX as \`children\` or as a slot prop — before reaching for Context. Use Context when many components at different depths genuinely share a value or dependency, such as theme, locale, or the signed-in user.

## Colocate, lift, compose, then share
- **Local state** — one component reads and writes it. Keep it there.
- **Lifted state** — siblings must agree on a value. Move it to the lowest common ancestor and pass value plus setter down.
- **Composition** — middle layers only forward props. Create the element where the data lives and pass it down as JSX, so the middle layer never sees the data.
- **Context** — many distant branches need the same value and drilling props would touch unrelated files.

## Lifting state: the closest common ancestor
State belongs in the lowest component that is an ancestor of every component that reads or writes it. If \`FilterBar\` sets a query and both \`ResultCount\` and \`ProductTable\` read it, the shared parent \`SearchPage\` owns the query. Lifting it to \`App\` would be a mistake: every unrelated feature under \`App\` now re-renders when a character is typed. Ask "who is the nearest common parent?" and stop there.

## Composition avoids drilling without Context
Suppose \`App\` has the user object, \`Layout\` arranges the page, \`Sidebar\` is a layout slot, and \`UserMenu\` needs the user. Drilling \`user\` through \`Layout\` and \`Sidebar\` pollutes components that do not care about it. Instead, \`App\` builds \`<Sidebar><UserMenu user={user} /></Sidebar>\` and hands the finished element to \`Layout\`. \`Layout\` and \`Sidebar\` accept \`children\` and never learn what a user is. This is the React docs' "passing JSX as children" pattern, and it also improves rendering: when \`App\` re-renders, a \`children\` element created higher up keeps its identity and expensive subtrees can skip work.

## Context is a dependency channel, not a dumping ground
Every component that calls \`useContext\` re-renders whenever the provider's \`value\` changes by \`Object.is\`. Writing \`value={{ theme, setTheme }}\` inline creates a new object on every provider render and re-renders every consumer. Split state and actions into separate contexts, or memoize the value when the provider re-renders often. Context is excellent for low-churn, widely read values; for high-frequency updates with many subscribers, a store with selector subscriptions (Zustand, Redux) lets each component subscribe to only its slice.

| Situation | Best tool | Why |
| --- | --- | --- |
| One component owns the value | \`useState\` locally | Smallest blast radius |
| Siblings need the same value | Lift to common parent | Explicit data flow, easy to trace |
| Intermediate layers do not use it | Composition (\`children\` or slot) | No prop drilling, no Context coupling |
| Many distant consumers, low churn | Context split by concern | Dependency injection without prop noise |
| High-frequency shared updates | External store with selectors | Only subscribed slices re-render |

## Common pitfalls
- **Lifting too high** causes unrelated re-renders and turns a local concern into global coupling.
- **Storing derived values** in state (a filtered list, a count) creates sync bugs; compute them during render instead.
- **Reaching for Context for a two-level prop** adds indirection and provider nesting for no benefit.
- **Default Context values** silently mask a missing provider; throw when the context is \`null\` in a custom hook.

## Interview soundbite
"Lift state only as high as the closest common parent, compose JSX to bypass layers that do not care, and reach for Context when the value is truly shared across distant branches."`,
      code: `import { useState, type ReactNode } from "react";

// 1) Lift only to the closest common parent: both siblings read the same query.
function SearchPage() {
  const [query, setQuery] = useState("");
  return (
    <>
      <FilterBar value={query} onChange={setQuery} />
      <ResultCount query={query} />
      <ProductTable query={query} />
    </>
  );
}

// 2) Composition instead of drilling: App creates the finished <UserMenu />
//    where user data lives and passes it as a slot; Layout never sees "user".
function App({ user }: { user: { name: string } }) {
  return <Layout sidebar={<Sidebar><UserMenu user={user} /></Sidebar>} />;
}

function Layout({ sidebar, children }: { sidebar: ReactNode; children?: ReactNode }) {
  return (
    <div className="layout">
      <aside>{sidebar}</aside>
      <main>{children}</main>
    </div>
  );
}

// 3) Context only for widely shared, low-churn dependencies such as theme.
//    Split state and actions, or memoize the value, to limit consumer re-renders.`,
      codeLanguage: "tsx",
      explanation:
        "State should live at the lowest common ancestor of its consumers, composition should remove prop drilling, and Context should be reserved for genuinely shared distant dependencies.",
      followUpQuestions: [
        "Why does an inline object passed to a Context provider cause extra re-renders?",
        "How does passing JSX as children prevent re-renders of expensive subtrees?",
        "When would you choose Zustand over React Context for shared state?",
      ],
    },
    {
      id: "react-usereducer-context-architecture",
      question:
        "How do you structure complex state with useReducer and Context so transitions are predictable and the whole tree does not re-render?",
      answer: `Use \`useReducer\` when state transitions are complex enough that you want them named, centralized, and unit-testable as a pure function \`(state, action) => nextState\`. Put the reducer at the feature boundary, and expose state and \`dispatch\` through two separate contexts so components that only dispatch never re-render when state changes. Compute derived values during render rather than storing them in the reducer.

## When a reducer beats several useState calls
Reach for \`useReducer\` when several fields change together, when the next state depends on the previous state in non-trivial ways, when you want impossible states to be unrepresentable, or when business rules deserve unit tests outside React. A reducer turns scattered \`setX\` calls into an explicit state machine: the component dispatches *what happened* (\`{ type: "itemAdded", id, text }\`), and the reducer decides *what changes*. Use the optional third argument \`useReducer(reducer, initialArg, init)\` to compute expensive initial state lazily.

## Pure reducers, explicit actions
A reducer must be pure: no fetching, no \`localStorage\`, no \`Date.now()\`, no \`Math.random()\`, and no mutation of the previous state. Generate IDs, timestamps, and random values in the event handler or action creator and pass them in the action. React may call reducers twice in development under StrictMode precisely to surface impurity. Use a discriminated union for actions and an exhaustive \`switch\` so TypeScript flags any missing case.

## Split state and dispatch contexts
The common mistake is one context whose value is \`{ state, dispatch }\`. That object changes on every action, so every consumer re-renders even if it only ever calls \`dispatch\`. Since \`dispatch\` identity is stable for the lifetime of the component, define \`StateContext\` (value: \`state\`) and \`DispatchContext\` (value: \`dispatch\`). Components that only trigger actions call \`useTodoDispatch()\` and never re-render on state changes. Components that read state call \`useTodos()\`.

If state consumers still re-render too broadly, split the state context per concern (list state versus filter state), use selectors with \`useSyncExternalStore\`, or move to an external store. When you need to reset the whole feature, remounting the provider with a changing \`key\` is cleaner than adding a \`reset\` action everywhere.

## Example walkthrough: a todo feature
\`TodoProvider\` owns one \`useReducer\` call. \`AddTodoForm\` only needs \`dispatch\` — typing does not re-render it when unrelated todos change. \`TodoList\` reads \`state.todos\` and derives the visible list from \`state.filter\` during render instead of storing a duplicated \`visibleTodos\` array. \`FilterButtons\` dispatches \`filtered\` and reads only the filter if given its own context.

| Approach | Best for | Watch out for |
| --- | --- | --- |
| \`useState\` | One or two independent values | Updates scattered across handlers get out of sync |
| \`useReducer\` locally | A state machine inside one component | Boilerplate for trivial state |
| \`useReducer\` + single Context | Feature-wide shared state | Every consumer re-renders on every action |
| \`useReducer\` + split contexts | Read/write separation | Still re-renders all state readers |
| External store with selectors | High-frequency or very broad state | Extra dependency and concepts |

## Common pitfalls
- **Side effects inside the reducer** (fetch calls, storage writes) break purity and run twice under StrictMode. Perform them in event handlers, actions, or effects after state commits.
- **Mutating state** (for example \`state.todos.push(...)\`) breaks reference equality checks and memoization; always return new arrays and objects.
- **Passing an inline object / function as the provider value** recreates it every render. The stable \`dispatch\` can be passed directly; memoize any derived value.
- **Storing derived data** such as counts or filtered arrays duplicates truth and drifts out of sync.

## Interview soundbite
"Keep transitions pure and named in a reducer, provide state and dispatch through separate contexts so dispatch-only components stay quiet, and derive everything else during render."`,
      code: `import { createContext, useContext, useReducer, type Dispatch, type ReactNode } from "react";

type Todo = { id: string; text: string; done: boolean };
type State = { todos: Todo[]; filter: "all" | "open" | "done" };
type Action =
  | { type: "added"; id: string; text: string } // id created by caller keeps reducer pure
  | { type: "toggled"; id: string }
  | { type: "filtered"; filter: State["filter"] };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "added":
      return { ...state, todos: [...state.todos, { id: action.id, text: action.text, done: false }] };
    case "toggled":
      return { ...state, todos: state.todos.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t)) };
    case "filtered":
      return { ...state, filter: action.filter };
  }
}

const StateCtx = createContext<State | null>(null);
const DispatchCtx = createContext<Dispatch<Action> | null>(null);

export function TodoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { todos: [], filter: "all" });
  // dispatch is stable, so dispatch-only consumers skip re-renders on state changes.
  return (
    <DispatchCtx.Provider value={dispatch}>
      <StateCtx.Provider value={state}>{children}</StateCtx.Provider>
    </DispatchCtx.Provider>
  );
}

export function useTodos() {
  const ctx = useContext(StateCtx);
  if (!ctx) throw new Error("useTodos must be used inside TodoProvider");
  return ctx;
}

export function useTodoDispatch() {
  const ctx = useContext(DispatchCtx);
  if (!ctx) throw new Error("useTodoDispatch must be used inside TodoProvider");
  return ctx;
}`,
      codeLanguage: "tsx",
      explanation:
        "A pure reducer centralizes complex transitions, and separate state and dispatch contexts prevent dispatch-only components from re-rendering on every state change.",
      followUpQuestions: [
        "Why is dispatch referentially stable across renders?",
        "What breaks when a reducer is impure, and how does StrictMode expose it?",
        "How would you reset a useReducer-based feature cleanly?",
        "When would you replace Context with an external store?",
      ],
    },
    {
      id: "react-global-state-redux-zustand",
      question:
        "When does React state actually need to be global, and how do Redux Toolkit and Zustand compare for managing it?",
      answer: `Global client state is justified when distant, unrelated parts of the UI read and write the same long-lived data — an authenticated session, theme, feature flags, a multi-step editor draft, or a cart that survives navigation. Redux Toolkit is a structured, event-based store with strong DevTools, middleware, and conventions that scale across large teams; Zustand is a tiny hook-based store where components subscribe to selected slices, trading ceremony for minimal boilerplate. Neither is a server-data cache: fetched data belongs in TanStack Query, framework loaders, or Server Components.

## Classify state before picking a library
Most "global state" problems are misdiagnosed. Sort state into five buckets first:
- **Local UI state** (open/closed, input value, hover) → \`useState\` in the owning component.
- **Server state** (todos, products, profile) → a query cache that owns fetching, freshness, and invalidation.
- **URL state** (filters, pagination, active tab) → route params or search params, so it is shareable and survives reloads.
- **Shared client state** (session summary, cart draft, theme, cross-page wizard) → a global client store.
- **Form state** → local state, \`useReducer\`, or a form library until submission.

Only the fourth bucket justifies a client store, and only when the data is read or written by components that do not share a convenient parent.

## Redux Toolkit: events, structure, ecosystem
Redux Toolkit (RTK) is the modern Redux. \`configureStore\` sets up DevTools and sensible middleware; \`createSlice\` bundles action creators and reducers, and Immer lets you write "mutating" reducer code that produces immutable updates. State changes are described as events (\`cart/itemAdded\`), which gives excellent DevTools time travel, action logs, and testability. RTK's ecosystem — listener middleware, RTK Query for server state, persistence libraries — suits large teams that benefit from enforced conventions and audited update flows. The cost is concepts and boilerplate: slices, selectors, provider setup, and careful selector design.

## Zustand: minimal store with selectors
Zustand is a single \`create\` call that returns a hook. There is no provider, reducers are plain functions calling \`set\` and \`get\`, and components subscribe to selectors: \`useCartStore((s) => s.items)\`. Only components whose selected value changed re-render, which delivers Redux-like subscription performance with far less code. Middleware adds persistence, DevTools, and Immer. The trade-offs are fewer guardrails on how state is organized and a module-level singleton — on the server you must create a store per request (a factory plus a provider or \`useStore\`) so one user's state does not leak into another's.

| Dimension | Redux Toolkit | Zustand |
| --- | --- | --- |
| Mental model | Events → reducers → new state | Hook store with \`set\` functions |
| Setup | Store, slices, Provider, typed hooks | One \`create\` call, optional middleware |
| DevTools | First-class, time travel, action log | Via middleware |
| Structure | Opinionated, scales with team size | Flexible, depends on team discipline |
| Server state | RTK Query or separate cache | Pair with TanStack Query |
| Best fit | Large apps, audited flows, many contributors | Small-to-medium apps, fast setup, focused stores |

## Common pitfalls
- **Putting server data in a global store** forces you to hand-roll caching, refetching, and invalidation. Keep server cache separate.
- **Subscribing to the whole store** — calling a Zustand hook without a selector, or a Redux selector that returns a fresh object/array each call — re-renders on every change. Select primitives or use \`useShallow\` / \`shallowEqual\`.
- **Module-level Zustand state on the server** leaks between requests during SSR. Use a per-request store factory.
- **Using Context as a high-frequency store** re-renders every consumer on each update; Context is dependency injection, not a performant shared store.
- **Dispatching on every keystroke** to a global store when the draft is local form state.

## Interview soundbite
"Global state is for shared, long-lived client data, not server caches or local UI; Redux Toolkit gives structure and event history for large teams, while Zustand gives selector-based subscriptions with almost no boilerplate."`,
      code: `import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";

type CartState = {
  items: Record<string, number>;
  add: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
};

// Module-level store is fine for client-only apps; in SSR create one store per request.
export const useCartStore = create<CartState>()((set) => ({
  items: {},
  add: (id) => set((s) => ({ items: { ...s.items, [id]: (s.items[id] ?? 0) + 1 } })),
  remove: (id) => set((s) => { const { [id]: _, ...rest } = s.items; return { items: rest }; }),
  clear: () => set({ items: {} }),
}));

// Select only primitives: this component re-renders only when the total count changes.
export function CartBadge() {
  const count = useCartStore((s) => Object.values(s.items).reduce((a, b) => a + b, 0));
  return <span aria-label="Items in cart">{count}</span>;
}

// Selecting multiple fields returns a new object each call, so use useShallow.
export function CartSummary() {
  const { items, clear } = useCartStore(useShallow((s) => ({ items: s.items, clear: s.clear })));
  return <button onClick={clear}>Clear {Object.keys(items).length} items</button>;
}`,
      codeLanguage: "tsx",
      explanation:
        "Only shared, long-lived client data belongs in a global store; Redux Toolkit favors structured event flows for large teams, while Zustand favors minimal selector-based hooks.",
      followUpQuestions: [
        "Which categories of React state should never live in a global client store?",
        "Why can a Zustand selector that returns an object cause unnecessary re-renders?",
        "How do Redux Toolkit and Zustand handle SSR safely?",
        "When would you choose Redux Toolkit over Zustand?",
      ],
    },
    {
      id: "react-server-state-tanstack-query",
      question:
        "Why should server state be managed separately from client state, and how does TanStack Query handle caching, deduplication, and invalidation?",
      answer: `Server state is asynchronous, shared, and owned by the backend, so your copy is stale almost immediately; client state is synchronous UI state that only your app cares about. TanStack Query treats server data as a keyed cache: \`useQuery\` serves cached data instantly, dedupes identical in-flight requests, refetches stale data in the background, and updates every subscriber when a mutation invalidates a key. Keep form drafts, toggles, and wizard steps in \`useState\`, \`useReducer\`, or a small store, and let the query cache own fetched data.

## Two kinds of state with different lifecycles
Client state has a single owner (the browser tab) and is always "fresh." Server state has a remote owner: it can change without your app knowing, it arrives over a network with loading and error states, and multiple components need the same data. Stuffing server data into Redux or Context means re-implementing caching, request deduplication, retries, race-condition handling, background refresh, and garbage collection. A query cache gives all of that declaratively.

## The query cache lifecycle
- **Query key = identity.** Every variable that affects the result belongs in the key: \`["todos", filter, page]\`. Two components using the same key share one cache entry and one request.
- **\`staleTime\` (default \`0\`).** How long fetched data is considered fresh. While fresh, cached data is served with no automatic background refetch on mount, window focus, or reconnect.
- **Stale data.** Once \`staleTime\` passes, cached data is still shown immediately, but TanStack Query triggers a background refetch from \`refetchOnMount\`, \`refetchOnWindowFocus\`, and reconnect defaults.
- **\`gcTime\` (formerly \`cacheTime\`, default 5 minutes).** How long an inactive query (no mounted observers) stays in memory before being garbage-collected.
- **Retries.** Failed queries retry three times with exponential backoff by default.

## Deduplication and shared subscribers
Ten components mounting with the same key trigger one network call; the rest subscribe to the same cache entry. When a background refetch returns, every observer re-renders with the new data. TanStack Query also does structural sharing, so if a refetched JSON payload is deeply equal to the cached one, the data reference is preserved and memoized components avoid unnecessary work.

## Invalidation and mutations
\`useMutation\` handles writes. After a successful mutation, call \`queryClient.invalidateQueries({ queryKey: ["todos"] })\`: matching queries are marked stale and active ones refetch. For instant feedback, use \`setQueryData\` to update the cache directly, or make the mutation optimistic: in \`onMutate\`, cancel in-flight queries, snapshot previous data, and write the optimistic value; in \`onError\`, roll back to the snapshot; in \`onSettled\`, invalidate so the server becomes the source of truth. React 19's \`useOptimistic\` can handle purely local optimistic display, but the query cache is still what reconciles with the server.

| Concern | Hand-rolled in Redux/Context | TanStack Query |
| --- | --- | --- |
| Loading / error state | Manual flags per feature | \`isPending\`, \`isError\`, \`error\` |
| Request deduplication | Custom or absent | Built into the cache |
| Freshness / refetching | Manual effects | \`staleTime\`, focus/mount refetch |
| Cache cleanup | Manual | \`gcTime\` garbage collection |
| Mutation sync | Dispatch + refetch effects | \`invalidateQueries\`, \`setQueryData\` |

## Common pitfalls
- **Copying query data into local state** (\`useEffect(() => setRows(data), [data])\`) recreates a stale cache. Derive or transform during render with \`select\`.
- **Incomplete query keys** return wrong cached data when filters change; include every variable, and gate dependent queries with \`enabled\`.
- **Conflating \`isPending\` and \`isFetching\`.** In v5, \`isPending\` means no data yet; \`isLoading\` is \`isPending && isFetching\`; a background refetch sets \`isFetching\` while data stays visible.
- **\`staleTime: Infinity\` without invalidation** freezes data forever.
- **A shared \`QueryClient\` on the server** leaks data between users; create one per request and dehydrate/hydrate it.
- **Not invalidating related keys** after mutations leaves lists and detail views inconsistent.

## Interview soundbite
"Server state is a cache of someone else's data: key it, serve it stale, dedupe and refetch in the background, and sync it with targeted invalidation instead of storing it in global client state."`,
      code: `import { QueryClient, QueryClientProvider, useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, gcTime: 5 * 60_000 } },
});

type Todo = { id: string; title: string };

function TodoList({ filter }: { filter: string }) {
  const qc = useQueryClient();
  const todos = useQuery({
    queryKey: ["todos", filter], // every variable that affects the result is part of the key
    queryFn: async ({ signal }) => {
      const res = await fetch("/api/todos?filter=" + encodeURIComponent(filter), { signal });
      if (!res.ok) throw new Error("Failed to load todos");
      return (await res.json()) as Todo[];
    },
  });

  const toggle = useMutation({
    mutationFn: (id: string) => fetch("/api/todos/" + id + "/toggle", { method: "POST" }),
    // Mark list queries stale; active ones refetch and all subscribers update.
    onSuccess: () => qc.invalidateQueries({ queryKey: ["todos"] }),
  });

  if (todos.isPending) return <p role="status">Loading…</p>;
  if (todos.isError) return <p role="alert">{todos.error.message}</p>;

  return (
    <ul>
      {todos.data.map((t) => (
        <li key={t.id}>
          <button onClick={() => toggle.mutate(t.id)} disabled={toggle.isPending}>{t.title}</button>
        </li>
      ))}
    </ul>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TodoList filter="open" />
    </QueryClientProvider>
  );
}`,
      codeLanguage: "tsx",
      explanation:
        "TanStack Query separates server state from client state by managing it as a keyed cache with stale-while-revalidate refetching, request deduplication, and invalidation after mutations.",
      followUpQuestions: [
        "What is the difference between staleTime and gcTime?",
        "How do you implement an optimistic mutation with rollback in TanStack Query?",
        "Why is isPending different from isFetching in TanStack Query v5?",
        "How should TanStack Query be set up for SSR or streaming?",
      ],
    },
    {
      id: "react-data-fetching-race-conditions",
      question:
        "What causes race conditions in useEffect data fetching, and how do you fix them with cleanup and AbortController?",
      answer: `A race condition appears when a \`useEffect\` fetch is not tied to the effect run that started it: a slow earlier request can resolve after a newer one and overwrite the UI with stale data. Return a cleanup function that aborts the in-flight request with \`AbortController\`, and ignore \`AbortError\` so cancellations are not shown as failures. Cleanup runs before every effect re-run and on unmount, so each response is only applied if it still belongs to the latest input.

## The race, step by step
Imagine a search box whose effect fetches results whenever \`query\` changes:
1. The user types "re" — effect run #1 starts fetch A for "re".
2. The user types "react" — effect run #2 starts fetch B for "react".
3. Fetch B is fast and resolves, so the list shows "react" results.
4. Fetch A resolves later and calls \`setResults\` with "re" results.

The input says "react" while the list shows results for "re", and there is no error anywhere. The bug is that both effect runs write to the same state without checking whether they are still current.

## The cleanup contract
When an effect's dependencies change, React first runs the cleanup returned by the previous effect, then runs the new effect; on unmount it runs the final cleanup. Creating the \`AbortController\` *inside* the effect ties it to that run: the cleanup calls \`controller.abort()\`, and \`fetch\` receives \`{ signal }\`. Note that React 18 and 19 StrictMode intentionally mounts, unmounts, and remounts effects in development to verify your cleanup works — an aborted first request followed by a second is expected, not a bug.

## AbortController versus the ignore flag
The older pattern uses a closure flag: \`let ignore = false;\` then \`if (!ignore) setResults(data);\` and cleanup sets \`ignore = true\`. It fixes the UI race but lets the stale request finish and waste bandwidth. \`AbortController\` actually cancels the request: \`fetch\` rejects with a \`DOMException\` named \`AbortError\`, which you must filter out before setting error state:

\`\`\`text\`\`\`
if (err instanceof Error && err.name !== "AbortError") setError(err);
\`\`\`

In real apps you rarely hand-roll this. TanStack Query passes an \`AbortSignal\` to \`queryFn\` and cancels superseded or unmounted requests; React Router and Next.js loaders run before render; Server Components and \`use(promise)\` move data fetching out of \`useEffect\` entirely.

## Additional pitfalls
- **Declaring the effect callback \`async\`** returns a Promise instead of a cleanup function. Define an async function inside and call it, or use \`.then\` with a cleanup flag.
- **Forgetting to reset \`loading\` and \`error\`** when a new request starts leaves stale error banners or spinner states attached to the wrong query.
- **Missing or unstable dependencies.** Omitting \`query\` creates a stale closure; depending on an inline object or array re-runs the effect every render.
- **Setting a shared \`loading = false\` from the old request** after the new request started makes the spinner vanish too early. Guard all state writes, not just the data.
- **Ignoring abort errors** displays "request failed" whenever a user types quickly.
- **Not aborting non-fetch clients** such as axios (it accepts \`signal\`) or custom wrappers; pass the signal through.

| Approach | Cancels the request | Use when |
| --- | --- | --- |
| \`ignore\` flag | No, only skips state update | Non-cancellable promise or tiny demo |
| \`AbortController\` | Yes, via \`signal\` | Direct \`fetch\` or axios in an effect |
| Query library / framework loader | Yes, plus cache and dedupe | Production data fetching |

## Interview soundbite
"Every effect fetch must be disposable: cleanup aborts the request it started, and the component ignores anything that no longer belongs to the latest effect run."`,
      code: `import { useEffect, useState } from "react";

type Hit = { id: string; title: string };

export function SearchResults({ query }: { query: string }) {
  const [hits, setHits] = useState<Hit[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query) { setHits([]); return; }
    const controller = new AbortController(); // one controller per effect run
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/search?q=" + encodeURIComponent(query), {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Search failed");
        const data: Hit[] = await res.json();
        if (active) setHits(data); // only the current run may commit
      } catch (err) {
        // Aborted requests are intentional cancellations, not failures.
        if (active && !(err instanceof DOMException && err.name === "AbortError")) {
          setError(err instanceof Error ? err.message : "Unknown error");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => { active = false; controller.abort(); }; // runs before re-run and on unmount
  }, [query]);

  if (loading) return <p role="status">Searching…</p>;
  if (error) return <p role="alert">{error}</p>;
  return <ul>{hits.map((h) => <li key={h.id}>{h.title}</li>)}</ul>;
}`,
      codeLanguage: "tsx",
      explanation:
        "Effect cleanup with AbortController cancels superseded requests and guards state updates so only the response for the latest dependency value can update the UI.",
      followUpQuestions: [
        "What is the difference between using an ignore flag and AbortController?",
        "Why does StrictMode run effects twice in development?",
        "How does TanStack Query avoid this race condition for you?",
        "Why is declaring the useEffect callback async a bug?",
      ],
    },
    {
      id: "react-forms-actions-optimistic",
      question:
        "How do React 19 form Actions, useActionState, and useOptimistic improve form submission and optimistic UI?",
      answer: `In React 19, an Action is an async function whose lifecycle React manages — passed to \`<form action={...}>\`, wrapped by \`useActionState\`, or started inside a transition. \`useActionState(action, initialState)\` returns \`[state, formAction, isPending]\`, so validation errors, returned data, and pending UI come from one hook while uncontrolled inputs reset automatically after a successful action. \`useOptimistic(state, updateFn)\` derives a temporary optimistic view while an action is in flight and discards it automatically once the real state updates.

## From manual submit handlers to Actions
The classic pattern wires \`onSubmit\`, calls \`preventDefault()\`, builds \`FormData\`, tracks \`isSubmitting\`, \`error\`, and \`success\` flags, and resets the form manually. React 19 lets you pass an async function directly as \`<form action={saveName}>\`: React collects \`FormData\`, runs the function, and resets uncontrolled form fields when it finishes. When the action is a Server Function in a framework like Next.js, the form also works before JavaScript hydrates (progressive enhancement), posting to the server and re-rendering with the returned state.

## useActionState anatomy
\`const [state, formAction, isPending] = useActionState(action, initialState)\`:
- \`action\` has the signature \`(previousState, formData) => newState\` and may be sync or async.
- \`formAction\` is passed to \`<form action={formAction}>\`; React invokes the action with the current state and submitted \`FormData\`.
- \`isPending\` is \`true\` while the action is running, so submit buttons and live regions can reflect progress.
- The optional third argument is a permalink URL used for progressive-enhancement redirects on the server.

Expected validation failures should be *returned* as state (for example \`{ errors: { name: "Required" } }\`), not thrown. Reserve thrown errors for unexpected failures, which React surfaces to the nearest error boundary.

## useOptimistic is a projection, not a store
\`const [optimisticItems, addOptimisticItem] = useOptimistic(items, (current, newItem) => [...current, { ...newItem, pending: true }])\`. The optimistic value is computed from the real \`items\` plus pending updates for the duration of an action or transition, then thrown away: when the action finishes and \`items\` is updated (or unchanged), the UI renders the authoritative value. Two consequences follow: \`addOptimisticItem\` must be called inside an action or transition, and the real state you pass as the first argument must actually change when the action succeeds — otherwise the optimistic entry disappears immediately.

## Supporting pieces
\`useFormStatus()\` reads \`{ pending, data, method, action }\` for the nearest parent \`<form>\`, but it must be called in a child component rendered inside the form, not in the component that renders the \`<form>\`. For large, fully client-side forms with complex validation, react-hook-form with Zod remains a strong fit; validate again on the server for Server Actions.

| Approach | Pending UI | Form reset | Progressive enhancement | Best for |
| --- | --- | --- | --- | --- |
| \`useState\` + \`onSubmit\` | Manual | Manual | No | Tiny client-only forms |
| \`useActionState\` | Built-in \`isPending\` | Automatic for uncontrolled fields | Yes, with Server Functions | Validated submit flows |
| \`useOptimistic\` | Shows provisional items | Not applicable | Not applicable | Likes, comments, chat, lists |
| react-hook-form + Zod | \`formState.isSubmitting\` | \`reset()\` | Limited | Large client-side forms |

## Common pitfalls
- **Calling \`useOptimistic\` outside an action or transition** updates the wrong state or warns.
- **Passing uncontrolled inputs to \`<form action>\`** means React resets them after the action completes; switch to controlled inputs if you need to keep values after success.
- **Forgetting server-side validation** — client checks are UX, not security.
- **Disabling the whole form while pending** can drop focus and feel broken; prefer \`aria-busy\`, a spinner, and disabling only the submit button.
- **Expecting optimistic state to persist** after the action — it only lasts until the authoritative state updates.

## Interview soundbite
"Actions let React own the submit lifecycle, useActionState packages validation state and pending status together, and useOptimistic shows a temporary projection that React automatically reconciles with real state."`,
      code: `import { useActionState, useOptimistic, useState } from "react";

type NameState = { error?: string; savedName?: string };

async function saveName(_prev: NameState, formData: FormData): Promise<NameState> {
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 2) return { error: "Name must be at least 2 characters." };
  await api.updateName(name); // unexpected failures bubble to the nearest error boundary
  return { savedName: name };
}

export function NameForm() {
  const [state, formAction, isPending] = useActionState(saveName, {});
  return (
    <form action={formAction} aria-busy={isPending}>
      <label htmlFor="name">Display name</label>
      <input id="name" name="name" />
      {state.error && <p role="alert">{state.error}</p>}
      {state.savedName && <p role="status">Saved {state.savedName}</p>}
      <button disabled={isPending}>{isPending ? "Saving…" : "Save"}</button>
    </form>
  );
}

type Message = { id: string; text: string; sending?: boolean };

export function MessageList({ messages, send }: { messages: Message[]; send: (text: string) => Promise<void> }) {
  const [optimistic, addOptimistic] = useOptimistic(messages, (cur, text: string) => [
    ...cur, { id: "pending", text, sending: true },
  ]);
  async function formAction(formData: FormData) {
    const text = String(formData.get("text") ?? "");
    addOptimistic(text); // shown while send() runs; discarded when real messages update
    await send(text);
  }
  return (
    <>
      <ul>{optimistic.map((m) => <li key={m.id} aria-busy={m.sending}>{m.text}</li>)}</ul>
      <form action={formAction}><input name="text" /><button>Send</button></form>
    </>
  );
}`,
      codeLanguage: "tsx",
      explanation:
        "React 19 Actions let React manage submission, form reset, and pending state through useActionState, while useOptimistic layers a temporary optimistic view that reconciles automatically with real state.",
      followUpQuestions: [
        "What happens to uncontrolled form inputs after a form action completes?",
        "Why must the real state passed to useOptimistic actually change for the optimistic entry to persist?",
        "When should an action return an error state instead of throwing?",
        "How does useFormStatus differ from useActionState's isPending?",
      ],
    },
  ],
};

export const reactStateMeta: Record<string, FrontendQuestionMeta> = {
  "react-state-lifting-composition": {
    slug: "react-state-lifting-composition",
    difficulty: "easy",
    priority: "high",
    tags: ["react", "state", "composition", "context", "props"],
    relatedQuestionIds: ["react-usereducer-context-architecture", "react-global-state-redux-zustand"],
    estimatedReadMinutes: 4,
    frontendVersions: ["React 18", "React 19"],
  },
  "react-usereducer-context-architecture": {
    slug: "react-usereducer-context-architecture",
    difficulty: "medium",
    priority: "very-high",
    tags: ["react", "usereducer", "context", "state-management"],
    relatedQuestionIds: [
      "react-state-lifting-composition",
      "react-global-state-redux-zustand",
      "react-forms-actions-optimistic",
    ],
    estimatedReadMinutes: 6,
    frontendVersions: ["React 18", "React 19"],
  },
  "react-global-state-redux-zustand": {
    slug: "react-global-state-redux-zustand",
    difficulty: "medium",
    priority: "very-high",
    tags: ["react", "redux-toolkit", "zustand", "state-management"],
    relatedQuestionIds: [
      "react-state-lifting-composition",
      "react-usereducer-context-architecture",
      "react-server-state-tanstack-query",
    ],
    estimatedReadMinutes: 6,
    frontendVersions: ["React 18", "React 19", "Redux Toolkit 2", "Zustand 5"],
  },
  "react-server-state-tanstack-query": {
    slug: "react-server-state-tanstack-query",
    difficulty: "medium",
    priority: "very-high",
    tags: ["react", "tanstack-query", "server-state", "caching"],
    relatedQuestionIds: [
      "react-data-fetching-race-conditions",
      "react-global-state-redux-zustand",
      "react-streaming-selective-hydration",
    ],
    estimatedReadMinutes: 6,
    frontendVersions: ["React 18", "React 19", "TanStack Query v5"],
  },
  "react-data-fetching-race-conditions": {
    slug: "react-data-fetching-race-conditions",
    difficulty: "medium",
    priority: "very-high",
    tags: ["react", "useeffect", "abortcontroller", "fetching", "race-condition"],
    relatedQuestionIds: ["react-server-state-tanstack-query", "react-suspense-lazy-error-boundaries"],
    estimatedReadMinutes: 5,
    frontendVersions: ["React 18", "React 19"],
  },
  "react-forms-actions-optimistic": {
    slug: "react-forms-actions-optimistic",
    difficulty: "hard",
    priority: "medium",
    tags: ["react-19", "forms", "server-actions", "useoptimistic"],
    relatedQuestionIds: ["react-usereducer-context-architecture", "react-concurrent-transitions"],
    estimatedReadMinutes: 7,
    frontendVersions: ["React 19", "Next.js App Router"],
  },
};

export const reactStateVisualizations: Record<string, Diagram> = {
  "react-state-lifting-composition": {
    type: "flow",
    title: "Where should this piece of state live?",
    direction: "vertical",
    data: [
      { label: "Does one component own the value?\nKeep it local with useState", color: "success" },
      { label: "Do siblings need the same value?\nLift it to the closest common parent", color: "primary" },
      { label: "Are middle layers only forwarding it?\nCompose JSX via children or slots", color: "info" },
      { label: "Do many distant branches need it?\nUse Context, split by concern", color: "accent" },
      { label: "Is it server-owned or async?\nMove it to a query cache", color: "warning" },
    ],
  },
  "react-usereducer-context-architecture": {
    type: "layers",
    title: "useReducer with split state and dispatch contexts",
    data: [
      {
        label: "UI components — call useTodos() only when they read state",
        color: "primary",
        children: [{ label: "Dispatch-only components call useTodoDispatch() and never re-render on state changes" }],
      },
      { label: "State Context — value: state, changes on every action", color: "info" },
      { label: "Dispatch Context — value: dispatch, stable for the provider's lifetime", color: "accent" },
      { label: "TodoProvider — owns useReducer(reducer, initialState)", color: "success" },
      { label: "Pure reducer — (state, action) => nextState, unit-testable outside React", color: "warning" },
    ],
  },
  "react-global-state-redux-zustand": {
    type: "table-visual",
    title: "Picking shared state tooling",
    data: [
      {
        label: "Redux Toolkit — structured event store",
        color: "primary",
        children: [
          { label: "Slices, actions, DevTools time travel, middleware" },
          { label: "Best for large teams and audited update flows" },
        ],
      },
      {
        label: "Zustand — minimal selector store",
        color: "info",
        children: [
          { label: "create() hook, no provider, selector subscriptions" },
          { label: "Best for small-to-medium shared client state" },
        ],
      },
      {
        label: "Context — dependency injection",
        color: "accent",
        children: [
          { label: "Not a high-frequency store: all consumers re-render" },
          { label: "Best for theme, locale, session, feature flags" },
        ],
      },
      {
        label: "TanStack Query — server-state cache",
        color: "success",
        children: [
          { label: "Owns fetched data, freshness, retries, invalidation" },
          { label: "Never copy its data into a client store as truth" },
        ],
      },
    ],
  },
  "react-server-state-tanstack-query": {
    type: "graph",
    title: "TanStack Query cache lifecycle",
    data: {
      nodes: [
        { id: "fresh", label: "Fresh\nwithin staleTime", x: 14, y: 28, color: "success" },
        { id: "stale", label: "Stale\nserved + refetched", x: 44, y: 28, color: "warning" },
        { id: "fetching", label: "Fetching\ndeduped request", x: 44, y: 76, color: "primary" },
        { id: "inactive", label: "Inactive\nno observers", x: 80, y: 28, color: "muted" },
        { id: "gc", label: "Garbage collected\nafter gcTime", x: 80, y: 76, color: "accent" },
      ],
      edges: [
        { from: "fresh", to: "stale", label: "staleTime passes", directed: true },
        { from: "stale", to: "fetching", label: "mount / focus / reconnect", directed: true },
        { from: "fetching", to: "fresh", label: "success", directed: true },
        { from: "stale", to: "inactive", label: "last observer unmounts", directed: true },
        { from: "inactive", to: "gc", label: "gcTime elapses", directed: true },
        { from: "inactive", to: "fetching", label: "remount subscribes", directed: true },
      ],
      directed: true,
      highlightPath: ["stale", "fetching", "fresh"],
    },
  },
  "react-data-fetching-race-conditions": {
    type: "flow",
    title: "Aborting the stale search request",
    direction: "horizontal",
    data: [
      { label: "Type \"re\"\nEffect #1 starts fetch A", color: "primary" },
      { label: "Type \"react\"\nCleanup aborts A\nEffect #2 starts fetch B", color: "info" },
      { label: "Fetch A rejects\nAbortError is ignored", color: "warning" },
      { label: "Fetch B resolves\nOnly latest data commits", color: "success" },
    ],
  },
  "react-forms-actions-optimistic": {
    type: "flow",
    title: "React 19 form action and optimistic UI lifecycle",
    direction: "vertical",
    data: [
      { label: "User submits <form action={formAction}>\nReact collects FormData", color: "primary" },
      { label: "Action runs: action(prevState, formData)\nisPending becomes true", color: "info" },
      { label: "useOptimistic projects provisional UI\ninside the action or transition", color: "accent" },
      { label: "Action resolves with new state\nisPending false, uncontrolled fields reset", color: "success" },
      { label: "Optimistic view is discarded\nUI renders authoritative state, or rolls back on failure", color: "warning" },
    ],
  },
};
