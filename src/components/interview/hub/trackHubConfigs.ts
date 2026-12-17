/**
 * Track-specific curriculum descriptions and 4-week study plans for C++, Python,
 * and Frontend Interview Hubs. Written against the actual topic IDs in each
 * track's data files.
 */
import type { StudyWeekDefinition } from "./interviewHubData";

export const CPP_TOPIC_DESCRIPTIONS: Record<string, string> = {
  "cpp-basics":
    "Compilation pipeline, translation units, header guards, ODR, linkage, and ABI fundamentals.",
  "memory-management":
    "Stack vs heap layout, RAII, smart pointers, move semantics, alignment, and sanitizers.",
  "pointers-references":
    "Pointers vs references, const correctness, dangling views, universal references, and forwarding.",
  "oop-cpp":
    "Classes vs structs, virtual dispatch and vtables, diamond inheritance, slicing, and CRTP.",
  "ctors-dtors":
    "Copy/move constructors, Rule of Three/Five/Zero, virtual destructors, and copy elision.",
  stl:
    "Vector vs list vs deque, ordered vs hash maps, iterator invalidation, and STL algorithms.",
  templates:
    "Function and class templates, SFINAE, variadic templates, C++20 concepts, and two-phase lookup.",
  exceptions:
    "Stack unwinding, noexcept guarantees, exception safety levels, and destructor pitfalls.",
  concurrency:
    "std::thread, mutexes and locks, condition variables, atomics, memory ordering, and false sharing.",
  "modern-cpp":
    "C++11 through C++23 essentials: lambdas, constexpr, std::span, variant, ranges, and coroutines.",
  tooling:
    "Preprocessor vs constexpr, inline linkage, CMake, clang-tidy, ADL, and compiler diagnostics.",
  "misc-cpp":
    "Undefined behavior, PIMPL idiom, operator overloading, static lifetime, and interview checklists.",
};

export const CPP_STUDY_PLAN_WEEKS: StudyWeekDefinition[] = [
  {
    id: "cpp-week-1",
    label: "Week 1",
    focus: "Compilation, memory & pointers",
    topicIds: ["cpp-basics", "memory-management", "pointers-references"],
    outcome:
      "You can trace compilation and linking, explain RAII and smart pointers cleanly, and avoid dangling pointers or views under follow-up questioning.",
  },
  {
    id: "cpp-week-2",
    label: "Week 2",
    focus: "Object model, lifetimes & exceptions",
    topicIds: ["oop-cpp", "ctors-dtors", "exceptions"],
    outcome:
      "You can explain vtables, virtual destructors, the Rule of Five, and how noexcept shapes move semantics and exception safety.",
  },
  {
    id: "cpp-week-3",
    label: "Week 3",
    focus: "STL & generic programming",
    topicIds: ["stl", "templates"],
    outcome:
      "You can choose the right container with iterator-invalidation guarantees and reason about templates, SFINAE, and C++20 concepts.",
  },
  {
    id: "cpp-week-4",
    label: "Week 4",
    focus: "Concurrency, modern C++ & idioms",
    topicIds: ["concurrency", "modern-cpp", "tooling", "misc-cpp"],
    outcome:
      "You can reason about atomics and memory ordering, write modern C++17–23 code, and spot undefined behavior in code-review rounds.",
  },
];

export const PYTHON_TOPIC_DESCRIPTIONS: Record<string, string> = {
  basics:
    "CPython execution pipeline, bytecode, GIL overview, interactive vs script entry points, and PEP 8.",
  "data-types":
    "Dynamic typing, mutability, identity vs equality (`is` vs `==`), truthiness, and numeric precision.",
  strings:
    "String immutability, interning, slicing, formatting, encoding (UTF-8 vs bytes), and performance.",
  collections:
    "Lists, tuples, sets, dict hash internals, shallow vs deep copy, and `collections` helpers.",
  functions:
    "LEGB scope, `*args`/`**kwargs`, mutable default traps, closures, and first-class callables.",
  generators:
    "Iterator protocol, `yield` and `yield from`, generator expressions, and lazy evaluation.",
  oop:
    "Data model dunder methods, MRO and C3 linearization, `@classmethod` vs `@staticmethod`, and `__slots__`.",
  decorators:
    "Function and class decorators, `functools.wraps`, parameterized decorators, and functional tools.",
  exceptions:
    "Exception hierarchy, `try/except/else/finally`, custom exceptions, and chaining with `raise from`.",
  "file-io":
    "Context managers (`with`), `__enter__`/`__exit__`, `contextlib`, streaming I/O, and serialization.",
  modules:
    "Import system, `sys.path`, packages vs modules, circular imports, and virtual environments.",
  memory:
    "Reference counting, cyclic garbage collector, weak references, small-int caching, and profiling.",
  concurrency:
    "GIL mechanics, threading vs multiprocessing, `asyncio` event loop, and `concurrent.futures`.",
  advanced:
    "Metaclasses, descriptors, typing protocols, monkey patching, and classic Python gotchas.",
};

export const PYTHON_STUDY_PLAN_WEEKS: StudyWeekDefinition[] = [
  {
    id: "py-week-1",
    label: "Week 1",
    focus: "Execution model & built-in structures",
    topicIds: ["basics", "data-types", "strings", "collections"],
    outcome:
      "You can explain mutability, identity vs equality, and dict/list internals that open nearly every Python round.",
  },
  {
    id: "py-week-2",
    label: "Week 2",
    focus: "Functions, iterators & error handling",
    topicIds: ["functions", "generators", "exceptions"],
    outcome:
      "You can reason about LEGB closures, lazy generator pipelines, and clean exception propagation without mutable-default bugs.",
  },
  {
    id: "py-week-3",
    label: "Week 3",
    focus: "OOP, decorators & packaging",
    topicIds: ["oop", "decorators", "file-io", "modules"],
    outcome:
      "You can design clean Pythonic classes with dunder protocols, write parameterized decorators, and build custom context managers.",
  },
  {
    id: "py-week-4",
    label: "Week 4",
    focus: "Memory, GIL & concurrency",
    topicIds: ["memory", "concurrency", "advanced"],
    outcome:
      "You can defend threading vs multiprocessing vs asyncio choices around the GIL and explain reference counting, GC, and descriptors.",
  },
];

export const FRONTEND_TOPIC_DESCRIPTIONS: Record<string, string> = {
  // JavaScript
  "js-fundamentals":
    "Primitives vs references, coercion, equality (`==` vs `===`), hoisting, and strict mode.",
  "js-scope-closures":
    "Lexical scope, execution context, temporal dead zone, closures, and memory retention.",
  "js-objects-prototypes":
    "Prototype chains, `Object.create`, ES6 classes, property descriptors, and `Symbol`.",
  "js-functions-this":
    "`this` binding rules, `call`/`apply`/`bind`, arrow functions, currying, and debouncing.",
  "js-async-event-loop":
    "Call stack, Web APIs, microtask vs macrotask queues, Promises, and `async/await`.",
  "js-browser-performance":
    "DOM traversal, event delegation, `IntersectionObserver`, Web Workers, and client storage.",
  // React
  "react-fundamentals":
    "JSX, virtual DOM reconciliation, keys, controlled vs uncontrolled inputs, and composition.",
  "react-hooks":
    "`useState`, `useEffect` cleanup & dependencies, `useRef`, `useMemo`, and custom hooks.",
  "react-state-data":
    "Context trade-offs, external stores, optimistic updates, caching, and error boundaries.",
  "react-fiber-performance":
    "Fiber scheduling, transitions, suspense, code splitting, and avoiding wasted renders.",
  "react-ssr-rsc":
    "Server-side rendering, hydration mismatches, streaming SSR, and React Server Components.",
  // Angular
  "ng-fundamentals":
    "Standalone components, modules vs standalone APIs, bootstrapping, and Angular architecture.",
  "ng-components-templates":
    "Content projection, template syntax, lifecycle hooks, view queries, and host bindings.",
  "ng-change-detection":
    "Zone.js, `OnPush` strategy, zoneless change detection, and fine-grained Angular Signals.",
  "ng-di-services-rxjs":
    "Hierarchical injectors, `inject()`, RxJS operators, flattening maps, and subscription cleanup.",
  "ng-routing-forms":
    "Lazy routes, functional guards/resolvers, reactive forms, custom validators, and ControlValueAccessor.",
  "ng-http-performance":
    "HTTP interceptors, SSR hydration, deferrable views (`@defer`), and bundle optimization.",
  // Frontend Platform & System Design
  "fe-html-accessibility":
    "Semantic HTML, ARIA roles, keyboard focus management, landmarks, and screen-reader ergonomics.",
  "fe-css-layout":
    "Box model, Flexbox vs Grid, stacking contexts, specificity, and responsive fluid layouts.",
  "fe-browser-rendering":
    "Critical rendering path, DOM/CSSOM, layout/reflow, paint, compositing layers, and 60fps.",
  "fe-network-security":
    "HTTP caching, CORS, CSP, XSS/CSRF mitigations, cookies, and authentication token storage.",
  "fe-performance":
    "Core Web Vitals (LCP, INP, CLS), asset preloading, image formats, and tree shaking.",
  "fe-system-design":
    "Designing feeds, real-time collaborative editors, state normalization, and offline-first UX.",
};

export const FRONTEND_STUDY_PLAN_WEEKS: StudyWeekDefinition[] = [
  {
    id: "fe-week-1",
    label: "Week 1",
    focus: "JavaScript core & async runtime",
    topicIds: [
      "js-fundamentals",
      "js-scope-closures",
      "js-objects-prototypes",
      "js-functions-this",
      "js-async-event-loop",
      "js-browser-performance",
    ],
    outcome:
      "You can trace closures, `this` binding, prototype chains, and microtask vs macrotask ordering without guessing.",
  },
  {
    id: "fe-week-2",
    label: "Week 2",
    focus: "React internals, hooks & SSR",
    topicIds: [
      "react-fundamentals",
      "react-hooks",
      "react-state-data",
      "react-fiber-performance",
      "react-ssr-rsc",
    ],
    outcome:
      "You can reason about reconciliation, effect lifecycles, Fiber concurrency, and hydration/RSC boundaries in production apps.",
  },
  {
    id: "fe-week-3",
    label: "Week 3",
    focus: "Angular architecture, RxJS & signals",
    topicIds: [
      "ng-fundamentals",
      "ng-components-templates",
      "ng-change-detection",
      "ng-di-services-rxjs",
      "ng-routing-forms",
      "ng-http-performance",
    ],
    outcome:
      "You can compare Signals vs Zone.js change detection, structure hierarchical DI, and prevent RxJS memory leaks.",
  },
  {
    id: "fe-week-4",
    label: "Week 4",
    focus: "Web platform, security & system design",
    topicIds: [
      "fe-html-accessibility",
      "fe-css-layout",
      "fe-browser-rendering",
      "fe-network-security",
      "fe-performance",
      "fe-system-design",
    ],
    outcome:
      "You can diagnose LCP/INP/CLS bottlenecks, defend XSS/CSRF/CSP choices, and architect scalable frontend systems.",
  },
];
