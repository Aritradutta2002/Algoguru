import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "../types";

/**
 * Scope, closures and execution context — the questions that separate people
 * who memorised definitions from people who can reason about a runtime.
 */
export const jsScopeClosuresTopic: InterviewTopic = {
  id: "js-scope-closures",
  title: "Scope, Closures & Execution Context",
  icon: "🔒",
  questions: [
    {
      id: "js-closures",
      question: "What is a closure, and what are its practical use cases?",
      answer: [
        "A closure is a function bundled with the **lexical environment** in which it was created, so it can read and write those outer bindings even after the outer function has returned. Closures are how JavaScript implements data privacy, function factories, memoization, event handlers and the module pattern. The captured environment stays alive for as long as any closure can still reach it.",
        "",
        "## Mental model: a live environment record",
        "Every function object carries an internal `[[Environment]]` reference to the scope where it was defined. Calling the function creates a new execution context whose outer reference is that environment, so identifier lookup continues into the captured scope. The closure captures **bindings, not snapshots**: if two functions close over the same `count` variable, they observe each other's updates. Each call to the outer factory creates a fresh environment, which is why two counters built by the same function are independent.",
        "",
        "## Example walkthrough",
        "`createCounter` declares `let count = 0` and returns an object with `increment` and `read`. Both methods close over the same `count` binding. When `createCounter()` returns, its execution context is popped from the call stack, but the environment object survives because the returned functions reference it. Calling `increment()` mutates the shared binding and `read()` observes it. Calling `createCounter()` a second time allocates a new environment with its own `count`, so the two counters never interfere.",
        "",
        "## Where closures show up",
        "- **Encapsulation**: private state hidden behind public methods, as in the module pattern.",
        "- **Function factories and partial application**: `const double = multiply(2)` captures the first factor.",
        "- **Utilities**: `once`, `debounce`, `throttle` and memoization all store state in a closure.",
        "- **Event handlers**: callbacks capture the configuration that existed when they were registered.",
        "- **React hooks**: every render closes over that render's props and state, which is exactly why stale closures appear in effects.",
        "",
        "## Common pitfalls",
        "- **Stale closures**: a long-lived callback keeps reading an old variable instead of the latest state.",
        "- **Loop capture with `var`**: every callback shares one binding and sees the final value.",
        "- **Accidental retention**: capturing a large array or DOM node in a listener that never unsubscribes.",
        "- **Shared mutable state**: two closures over the same variable surprise you when one mutates it.",
        "- Assuming a closure copies a value; it reads the binding when the function runs.",
        "",
        "## Production practices",
        "Capture the smallest surface you need — copy a field into a local instead of closing over the whole object. Prefer parameters over implicit capture in asynchronous code so the value is explicit at call time. Always pair long-lived closures with cleanup: remove listeners, clear timers, abort subscriptions. Use `let`/`const` so each iteration gets its own binding, and write a test that creates two instances and asserts they do not share state.",
        "",
        "## Interview soundbite",
        "\"A closure is a function plus the live scope it was born in — it remembers bindings, not copies, and keeps that scope alive while it is reachable.\"",
      ].join("\n"),
      code: `function createCounter(start = 0) {
  let count = start; // captured binding, not a copy

  return {
    increment() {
      count += 1;
      return count;
    },
    read() {
      return count;
    },
  };
}

const a = createCounter();
const b = createCounter(10);
a.increment();
a.increment();
console.log(a.read(), b.read()); // 2 10 - independent environments

// once(): the closure stores whether it has already run.
function once(fn) {
  let called = false;
  let result;
  return function (...args) {
    if (!called) {
      called = true;
      result = fn.apply(this, args);
    }
    return result;
  };
}

const init = once(() => console.log("init"));
init(); // "init"
init(); // nothing happens

// A factory keeps the parameter alive after the call returns.
function makeGreeting(name) {
  return () => "Hello, " + name;
}
const greetAda = makeGreeting("Ada");
console.log(greetAda()); // "Hello, Ada"`,
      codeLanguage: "javascript",
      explanation:
        "A closure captures live lexical bindings, so it can keep private state alive after the outer function returns.",
      followUpQuestions: [
        "Why do two counters created by the same factory not share state?",
        "What is a stale closure and how does React expose it?",
        "Does a closure capture the variable or its value?",
        "How can a closure prevent garbage collection?",
      ],
    },
    {
      id: "js-execution-context",
      question:
        "Explain the JavaScript execution context and the call stack.",
      answer: [
        "An **execution context** is the environment in which JavaScript code is evaluated: it holds the variable environment, the lexical environment and the `this` binding. The engine creates a global context first, then pushes a new function context for every call and pops it when the call returns — that LIFO structure is the call stack. Each context is built in a creation phase (hoisting, scope chain, `this`) before its statements run in the execution phase.",
        "",
        "## Anatomy of a context",
        "The **VariableEnvironment** stores `var` declarations and function declarations. The **LexicalEnvironment** stores `let`, `const` and `class` bindings plus a reference to the outer environment, which forms the scope chain. The **ThisBinding** is resolved from the call site, except for arrow functions, which inherit it lexically. Module contexts add import bindings and use `undefined` as `this`; class field initializers get a private environment for `#names`. The `arguments` object and the function's parameters also live in the function context.",
        "",
        "## Creation phase versus execution phase",
        "During creation the engine scans the body, registers declarations, instantiates function objects, captures the outer scope reference, determines `this` and binds parameters. This phase is why function declarations are callable before their textual position and why `var` reads as `undefined`. During execution the engine evaluates statements in order, performs assignments and resolves identifiers through the scope chain. The TDZ exists precisely because `let`/`const` bindings are created in phase one but initialized in phase two.",
        "",
        "## The call stack",
        "The stack is a LIFO list of contexts. A call to `main()` pushes its context; `main` calls `square`, which pushes another; `square` calls `multiply`, pushing a third. Returns pop them in reverse order. Each frame keeps the return address and local state, so the engine knows where to resume. Deep or unbounded recursion exhausts the stack and throws `RangeError: Maximum call stack size exceeded`. Asynchronous callbacks do not grow the current stack: the event loop starts a fresh stack when it runs them, which is why stack traces across `await` can look incomplete.",
        "",
        "## Context types",
        "| Context | Created when | `this` | Notes |",
        "| --- | --- | --- | --- |",
        "| Global | script or module starts | `undefined` in modules, global object in scripts | lives until the realm ends |",
        "| Function | every function call | call-site dependent | new context per invocation |",
        "| Module | module is evaluated once | `undefined` | has its own top-level scope |",
        "| Eval | direct `eval` call | inherits caller | avoid in production |",
        "",
        "## Common pitfalls",
        "- Confusing the call stack with the task queue; promises and timers run outside the current stack.",
        "- Losing `this` when a method is passed as a callback, because the new context has a different call site.",
        "- Assuming `try/catch` catches rejected promises without `await`.",
        "- Holding closures that keep whole contexts alive longer than intended.",
        "- Blocking the single thread with long synchronous work, which delays every queued callback.",
        "",
        "## Production practices",
        "Keep functions small so each context is easy to reason about, name callbacks so stack traces are readable, and use `async/await` with `try/catch` for asynchronous error handling. Use the DevTools call stack and breakpoints rather than `console.log` archaeology. When recursion depth is data-dependent, convert to an explicit stack or chunk the work to avoid `RangeError`.",
        "",
        "## Interview soundbite",
        "\"An execution context is the runtime frame for a scope — variable environment, lexical environment and `this` — and the call stack is just the LIFO list of those frames.\"",
      ].join("\n"),
      code: `// Each call pushes a new execution context onto the call stack.
function multiply(a, b) {
  console.log("multiply", { a, b });
  return a * b;
}

function square(n) {
  console.log("square", { n });
  return multiply(n, n);
}

function main() {
  const result = square(4);
  console.log("main result", result);
}

main();
// Stack while multiply runs: main -> square -> multiply

// Creation phase: function declarations exist before execution.
console.log(typeof hoisted); // "function"
function hoisted() {
  return "ready";
}

// this belongs to the context and is fixed at call time.
const obj = {
  value: 7,
  show() {
    console.log(this.value);
  },
};
obj.show(); // 7
const detached = obj.show;
detached(); // undefined in strict mode, global object in sloppy mode

// Async callbacks start on a fresh stack later.
setTimeout(() => {
  console.log("timer runs from the event loop");
}, 0);

// Contexts that never pop overflow the stack.
function recurse(n) {
  return recurse(n + 1);
}
try {
  recurse(0);
} catch (error) {
  console.log(error.name); // RangeError
}`,
      codeLanguage: "javascript",
      explanation:
        "Execution contexts hold the variable environment, lexical environment and this binding, and the call stack is their LIFO lifecycle.",
      followUpQuestions: [
        "What are the creation and execution phases of a context?",
        "Why does deep recursion throw a RangeError?",
        "How does an async callback get its own call stack?",
        "Where does `this` live in an execution context?",
      ],
    },
    {
      id: "js-lexical-scope",
      question:
        "What is lexical scope, and how does the scope chain work?",
      answer: [
        "Lexical scope means a variable's visibility is decided by **where the code is written**, not where the function is called. The engine resolves each identifier by walking outward through the scope chain — local block, enclosing function, module, global — until it finds a binding or throws a `ReferenceError`. Closures are simply functions that keep that chain alive after the defining scope returns.",
        "",
        "## Mental model: static, not dynamic",
        "When a function is created, it stores a reference to its creation environment. That reference is fixed for the lifetime of the function, so moving the function elsewhere or calling it from a different file changes nothing about which variables it can see. This is why JavaScript is called **lexically scoped** or **statically scoped**. The one major exception is `this`, which is resolved from the call site and behaves dynamically; arrow functions opt out by inheriting `this` lexically.",
        "",
        "## The scope chain in practice",
        "Lookup starts in the innermost scope and proceeds outward. A block created by `if`, `for` or `try` adds a scope for `let`, `const` and `class`. A function adds a scope for its parameters, `var` and function declarations. A module adds a file-level scope, and the global scope sits at the end. If two scopes declare the same name, the inner one **shadows** the outer one for the entire inner block — even before the inner declaration executes, which is the TDZ.",
        "",
        "## Example walkthrough",
        "`const planet = 'Earth'; function outer() { const planet = 'Mars'; return () => planet; }` returns a function that resolves `planet` to `'Mars'`. Calling that function from a scope where `planet` is `'Venus'` still returns `'Mars'`, because lookup follows the definition chain, not the caller. If the inner function had no local `planet`, it would read `outer`'s binding, then the module binding, then global. If nothing matched, the engine would throw `ReferenceError: planet is not defined` rather than returning `undefined`.",
        "",
        "## Lexical versus dynamic",
        "| Aspect | Lexical scope | Dynamic scope |",
        "| --- | --- | --- |",
        "| Binding chosen by | source position | active call stack |",
        "| JavaScript | yes | only `this` resembles it |",
        "| Predictability | high, local reasoning | depends on every caller |",
        "| Typical languages | JavaScript, Java, Python | Bash, early Lisp dialects |",
        "",
        "## Common pitfalls",
        "- Assigning to an undeclared name in sloppy mode, which silently creates a global instead of a local.",
        "- Shadowing an outer variable and then reading it before the inner declaration, hitting the TDZ.",
        "- Assuming a callee can see the caller's locals; it cannot, unless they are passed as arguments.",
        "- Capturing a loop variable with `var` and getting the final value in every closure.",
        "- Using `eval` or `with`, which inject bindings at runtime and defeat static reasoning.",
        "",
        "## Production practices",
        "Keep scopes small, prefer `const`, and export through modules instead of attaching values to `globalThis`. Enable ESLint's `no-shadow` and `no-undef` rules, pass dependencies as parameters rather than reaching up the chain, and avoid `eval` and `with` entirely. When a closure only needs one field, copy it into a local so the captured scope stays narrow and obvious.",
        "",
        "## Interview soundbite",
        "\"Lexical scope is decided by where a function is written; the scope chain is the fixed outward walk from local to global, and closures are what keep that chain alive.\"",
      ].join("\n"),
      code: `const planet = "Earth"; // module/global scope

function outer() {
  const planet = "Mars"; // shadows the outer binding

  function inner() {
    // No local planet: lookup walks outward to outer().
    return planet;
  }
  return inner;
}

const readPlanet = outer();
console.log(readPlanet()); // "Mars" - definition scope, not call site
console.log(planet); // "Earth"

// Calling from a different scope changes nothing.
function caller() {
  const planet = "Venus";
  return readPlanet();
}
console.log(caller()); // still "Mars"

// Block scope limits let/const to the braces.
{
  let blockOnly = "inside";
  console.log(blockOnly); // "inside"
}
try {
  console.log(blockOnly);
} catch (error) {
  console.log(error.name); // ReferenceError
}

// var ignores blocks and belongs to the function.
function scoped() {
  if (true) {
    var functionScoped = "visible below";
  }
  return functionScoped;
}
console.log(scoped()); // "visible below"`,
      codeLanguage: "javascript",
      explanation:
        "Lexical scope binds identifiers by source position, so the scope chain is fixed at definition time and unaffected by the call site.",
      followUpQuestions: [
        "Why is `this` described as dynamic while variables are lexical?",
        "What happens when two scopes declare the same name?",
        "How does the scope chain differ between scripts and modules?",
        "Why does `eval` make scope analysis difficult?",
      ],
    },
    {
      id: "js-closure-loop",
      question:
        "Why do callbacks created inside a loop often log the same value, and how do you fix it?",
      answer: [
        "With `var`, the loop has a **single function-scoped binding** shared by every callback, so by the time the callbacks run the loop has finished and they all read the final value. `let` fixes it because each iteration gets a fresh binding, so each closure captures its own value. An IIFE, a `forEach` parameter or `bind` achieve the same snapshot effect by passing the value in explicitly.",
        "",
        "## Why it happens",
        "`for (var i = 0; i < 3; i++) { setTimeout(() => console.log(i)); }` prints `3, 3, 3`. The `setTimeout` callbacks are queued and run after the loop completes, and all three closures point at the same `i` binding, which is now `3`. This is not a timer bug or a closure bug in the narrow sense — it is **binding sharing**. The closure correctly reads the variable; the variable simply has one instance.",
        "",
        "## What `let` changes",
        "The specification creates a new environment per iteration for `let` declarations in `for`, `for...in` and `for...of` loops. Before each iteration's body runs, the current value is copied into a fresh binding, and closures created in that iteration keep that binding. That is why `for (let j = 0; j < 3; j++)` prints `0, 1, 2`. It also means reassigning `j` inside the body does not affect the next iteration's starting value, which surprises people who expect C-style mutation.",
        "",
        "## Example walkthrough",
        "The legacy fix wraps the body in an IIFE: `(function (captured) { setTimeout(() => console.log(captured)); })(i)`. The parameter creates a new binding per call, so each callback closes over its own `captured`. `arr.forEach((item, index) => ...)` works for the same reason — the callback receives fresh parameters per element. `setTimeout(logIndex.bind(null, i))` freezes the argument at bind time. Modern code should simply use `let` or `const` and avoid the ceremony.",
        "",
        "## Fixes compared",
        "| Approach | What is captured | Notes |",
        "| --- | --- | --- |",
        "| `var` + IIFE | a parameter copy | legacy, verbose |",
        "| `let` / `const` | per-iteration binding | preferred, zero ceremony |",
        "| `forEach` | callback parameters | arrays only |",
        "| `bind` | bound arguments | useful for named handlers |",
        "| `map` + `Promise.all` | per-element values | parallel async work |",
        "",
        "## Common pitfalls",
        "- Using `var` in an async loop and reading the index after an `await`.",
        "- Capturing a mutable object and mutating its properties later, so every callback sees the mutation.",
        "- Assuming `let` snapshots the value forever; reassigning the same `let` after creating the closure still affects it.",
        "- Forgetting that `for...of` with `const` creates a new binding per iteration, so reassigning it inside the body is a syntax-level error.",
        "- Mixing `var` and `let` in nested loops and losing track of which binding each callback sees.",
        "",
        "## Production practices",
        "Default to `let` and `const`, enable ESLint's `no-var`, and pass loop values as explicit parameters to asynchronous helpers. Prefer array methods such as `forEach`, `map` and `reduce` when the intent is per-element work. When launching async tasks in a loop, decide deliberately between sequential `for...of` with `await` and parallel `Promise.all`, and test the ordering rather than assuming it.",
        "",
        "## Interview soundbite",
        "\"`var` gives the loop one shared binding, `let` gives each iteration its own — closures remember the binding, so the fix is to change what gets captured.\"",
      ].join("\n"),
      code: `// var: one binding shared by every callback.
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log("var", i)); // 3 3 3
}

// let: a fresh binding per iteration.
for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log("let", j)); // 0 1 2
}

// Legacy fix: snapshot the value through an IIFE parameter.
for (var k = 0; k < 3; k++) {
  (function (captured) {
    setTimeout(() => console.log("iife", captured)); // 0 1 2
  })(k);
}

// forEach supplies fresh parameters for every element.
["a", "b", "c"].forEach((item, index) => {
  setTimeout(() => console.log("forEach", index, item));
});

// bind freezes arguments at bind time.
function logIndex(index) {
  console.log("bind", index);
}
for (var m = 0; m < 3; m++) {
  setTimeout(logIndex.bind(null, m)); // 0 1 2
}

// Async loop with let keeps a binding per iteration.
async function run() {
  for (let n = 0; n < 3; n++) {
    await Promise.resolve();
    console.log("await", n); // 0 1 2
  }
}
run();`,
      codeLanguage: "javascript",
      explanation:
        "Closures capture bindings rather than values, so var shares one loop binding while let creates a fresh one per iteration.",
      followUpQuestions: [
        "Why do the `setTimeout` callbacks run after the loop finishes?",
        "Does `let` in a `for` loop snapshot the value permanently?",
        "How would you fix the loop with `bind` instead of `let`?",
        "What changes when the loop body contains `await`?",
      ],
    },
    {
      id: "js-iife-modules",
      question:
        "What is an IIFE, and how is it used for encapsulation and modules?",
      answer: [
        "An **IIFE** (immediately invoked function expression) is a function expression that runs immediately after it is defined, giving its body a private scope. Before ES modules, it was the standard way to avoid polluting the global namespace and to expose only a public API — the module and revealing-module patterns. Modern code uses ES modules or block scope, but IIFEs still appear in standalone scripts, UMD bundles and one-off initialization code.",
        "",
        "## Mechanics",
        "A statement beginning with `function` is parsed as a declaration, so it cannot be invoked inline. Wrapping it in parentheses forces expression context: `(function () { ... })()`. The variant `(function () { ... }())` places the call inside the parentheses and is equally valid. Arrow IIFEs `(() => { ... })()` are common for small setup blocks. Unary tricks such as `!function () {}()` or `void function () {}()` also force expression context. Inside an IIFE, `this` is `undefined` in strict mode and the global object in sloppy mode, so pass `globalThis` explicitly when needed.",
        "",
        "## The module pattern",
        "The pattern declares private state inside the IIFE and returns an object containing only the public functions. Those functions close over the private state, so outside code can call them but cannot touch the variables directly. The **revealing module pattern** defines everything privately and returns an object literal that references the chosen functions, which keeps the public surface at the bottom of the file. Dependency injection `(function ($, window) { ... })(jQuery, window)` makes dependencies explicit and survives minification.",
        "",
        "## Example walkthrough",
        "`const counter = (function () { let count = 0; return { increment() { count += 1; }, read() { return count; } }; })();` exposes two methods and hides `count`. `counter.read()` returns `1` after an increment, while `typeof count` outside is `'undefined'`. Calling the IIFE a second time would create an entirely separate module with its own private state, which is how singletons and per-instance modules differ.",
        "",
        "## Trade-offs",
        "| Approach | Scope mechanism | Best for |",
        "| --- | --- | --- |",
        "| IIFE | function scope + closure | scripts, UMD, one-time init |",
        "| ES module | module scope | modern applications and libraries |",
        "| Block + `let` | block scope | small local helpers |",
        "| Class static block | class scope | class-level initialization |",
        "",
        "## Common pitfalls",
        "- **ASI hazard**: a preceding line without a semicolon can turn the IIFE into a function call on that value; start the IIFE with `;(` or keep semicolons.",
        "- Anonymous IIFEs produce unhelpful stack traces; name the function for debugging.",
        "- `this` inside the IIFE is not the object you expect unless you pass it in.",
        "- Long-lived listeners registered inside the IIFE keep its entire scope alive.",
        "- IIFEs are opaque to tree shaking, unlike ES module exports.",
        "",
        "## Production practices",
        "Use ES modules for new code so scope, exports and static analysis come from the language. Reserve IIFEs for script tags, UMD wrappers, polyfills and initialization that must run once without leaking globals. Add `'use strict'`, name the function, pass globals as parameters, and return an explicit API object rather than attaching properties to `window`.",
        "",
        "## Interview soundbite",
        "\"An IIFE is a function expression that runs once in its own private scope — the original module pattern, now mostly replaced by ES modules.\"",
      ].join("\n"),
      code: `// A function expression in parentheses is invoked immediately.
const counter = (function () {
  let count = 0; // private, unreachable from outside

  return {
    increment() {
      count += 1;
      return count;
    },
    read() {
      return count;
    },
  };
})();

counter.increment();
console.log(counter.read()); // 1
console.log(typeof count); // "undefined" - no leak

// Arrow IIFE: keeps the surrounding lexical \`this\`.
const config = (() => ({ debug: false, retries: 3 }))();
console.log(config.retries); // 3

// Revealing module pattern: define privately, expose explicitly.
const store = (function (initial) {
  const items = [...initial];
  function add(item) {
    items.push(item);
  }
  function list() {
    return [...items];
  }
  return { add, list };
})(["a"]);

store.add("b");
console.log(store.list()); // ["a", "b"]

// Dependency injection keeps globals explicit and minifier-safe.
(function (global) {
  global.AppVersion = "1.0.0";
})(globalThis);
console.log(globalThis.AppVersion); // "1.0.0"

// ASI hazard: the leading semicolon protects this IIFE.
const value = 1
;(function () {
  console.log("runs after value assignment");
})();`,
      codeLanguage: "javascript",
      explanation:
        "An IIFE runs a function expression immediately to create private state and expose only a chosen public API.",
      followUpQuestions: [
        "Why do you need parentheses around the function in an IIFE?",
        "What is the revealing module pattern?",
        "How do ES modules make the IIFE module pattern obsolete?",
        "Why is the leading semicolon sometimes required before an IIFE?",
      ],
    },
    {
      id: "js-memory-leaks-closures",
      question:
        "How can closures cause memory leaks, and how do you prevent them?",
      answer: [
        "A closure keeps its lexical environment reachable, so if a long-lived reference holds the closure, every variable it captured stays in memory. Leaks happen when that retention outlives the feature — forgotten timers, listeners on `window`, caches that never evict, or detached DOM nodes still referenced by a callback. Fixes are to release references, remove listeners, capture narrowly, and use `WeakMap` or `WeakRef` where appropriate.",
        "",
        "## Retention model",
        "Garbage collection is about **reachability from roots**, not about a function returning. The roots include the global object, the current call stack and active timers or listeners. If a root reaches a closure, the closure reaches its `[[Environment]]`, and that environment reaches every binding in scope. Engine optimizations may avoid retaining variables that are provably unused, but you should never design around that. A DOM node removed from the document can still be retained by a JavaScript reference, which is the classic **detached DOM** leak.",
        "",
        "## Common scenarios",
        "- `setInterval` that is never cleared, capturing a large buffer in its callback.",
        "- A `window` or `document` listener registered by a component and never removed.",
        "- A listener removed with a different function reference, so the original stays attached.",
        "- An unbounded `Map` cache keyed by DOM nodes or request objects.",
        "- Observers, websocket subscriptions or event emitters that outlive the consumer.",
        "- Capturing a whole `this` or a large array when only one field is needed.",
        "",
        "## Example walkthrough",
        "`function mount() { const state = new Array(100000).fill('row'); const onClick = () => console.log(state.length); window.addEventListener('click', onClick); }` keeps the array alive for the life of the page, even after the widget is gone. Returning a cleanup that calls `window.removeEventListener('click', onClick)` restores collectability. With `AbortController`, one `controller.abort()` removes every listener registered with `{ signal: controller.signal }`, which is far less error-prone than tracking each reference.",
        "",
        "## Fixes and trade-offs",
        "| Scenario | Why it leaks | Fix |",
        "| --- | --- | --- |",
        "| Interval or timeout | callback stays queued | `clearInterval` in cleanup |",
        "| DOM listener | root keeps the function | `removeEventListener` or abort signal |",
        "| Object-keyed cache | strong key retains entry | `WeakMap` or an LRU bound |",
        "| Detached node | JS reference keeps the subtree | null the reference after removal |",
        "| Large capture | environment holds everything | copy only the needed field |",
        "",
        "## Common pitfalls",
        "- Calling `removeEventListener` with an inline arrow function, which is a different reference each time.",
        "- Assuming `{ once: true }` solves long-lived elements; it only helps for a single firing.",
        "- Using `WeakRef` or `FinalizationRegistry` for correctness; collection timing is not guaranteed.",
        "- Keeping a module-level singleton that accumulates subscribers across hot reloads.",
        "- Forgetting to null out references in a `destroy()` method after removing the DOM.",
        "",
        "## Production practices",
        "Tie every subscription to a lifecycle: clear timers, abort controllers, disconnect observers, and unsubscribe in the same place you subscribe. Bound caches with an LRU or use `WeakMap` for object keys. Capture fields, not whole objects. Use DevTools heap snapshots and the allocation timeline to confirm that a component's memory is released, and test mount/unmount cycles rather than assuming cleanup works.",
        "",
        "## Interview soundbite",
        "\"A closure is a path from a GC root to its captured environment — as long as something reachable holds the function, that environment cannot be collected, so cleanup means dropping the reference.\"",
      ].join("\n"),
      code: `// Leak 1: a timer that is never cleared keeps its closure alive.
function startPolling() {
  const hugeBuffer = new Array(1_000_000).fill("x");
  const id = setInterval(() => {
    console.log("polling", hugeBuffer.length);
  }, 1000);
  return () => clearInterval(id); // cleanup, not a leak
}

// Leak 2: a window listener captures state forever.
function mountWidget() {
  const state = { items: new Array(100_000).fill("row") };
  const onClick = () => console.log(state.items.length);
  window.addEventListener("click", onClick);

  // removeEventListener needs the same function reference.
  return () => window.removeEventListener("click", onClick);
}

// Modern cleanup: one signal aborts every listener at once.
function mountWithSignal() {
  const controller = new AbortController();
  const onResize = () => console.log("resize");
  window.addEventListener("resize", onResize, { signal: controller.signal });
  return () => controller.abort();
}

// Leak 3: an unbounded cache. WeakMap keys disappear with the object.
const metadata = new WeakMap();
function tag(element, data) {
  metadata.set(element, data);
}

// Capture narrowly: only the field you need, not the whole user.
function makeLabel(user) {
  const name = user.name;
  return () => name;
}`,
      codeLanguage: "javascript",
      explanation:
        "Closures retain their entire captured environment, so leaks are fixed by breaking long-lived references and cleaning up subscriptions.",
      followUpQuestions: [
        "Why can a removed DOM node still be retained?",
        "What is the difference between WeakMap and Map for caches?",
        "Why does removeEventListener sometimes fail to detach a handler?",
        "How would you confirm a closure leak with DevTools?",
      ],
    },
  ],
};

export const jsScopeClosuresMeta: Record<string, FrontendQuestionMeta> = {
  "js-closures": {
    slug: "js-closures",
    difficulty: "medium",
    priority: "very-high",
    tags: ["closures", "scope", "encapsulation", "memory"],
    relatedQuestionIds: ["js-lexical-scope", "js-closure-loop", "js-memory-leaks-closures"],
    estimatedReadMinutes: 6,
    frontendVersions: ["ES2023"],
  },
  "js-execution-context": {
    slug: "js-execution-context-and-call-stack",
    difficulty: "medium",
    priority: "high",
    tags: ["execution-context", "call-stack", "hoisting", "engine"],
    relatedQuestionIds: ["js-hoisting-tdz", "js-lexical-scope", "js-closures"],
    estimatedReadMinutes: 6,
    frontendVersions: ["ES2023"],
  },
  "js-lexical-scope": {
    slug: "js-lexical-scope-chain",
    difficulty: "easy",
    priority: "high",
    tags: ["scope", "lexical-scope", "scope-chain"],
    relatedQuestionIds: ["js-closures", "js-execution-context", "js-var-let-const"],
    estimatedReadMinutes: 4,
    frontendVersions: ["ES2023"],
  },
  "js-closure-loop": {
    slug: "js-closures-in-loops",
    difficulty: "medium",
    priority: "very-high",
    tags: ["closures", "loops", "var", "let"],
    relatedQuestionIds: ["js-closures", "js-var-let-const", "js-lexical-scope"],
    estimatedReadMinutes: 5,
    frontendVersions: ["ES2023"],
  },
  "js-iife-modules": {
    slug: "js-iife-and-module-patterns",
    difficulty: "easy",
    priority: "medium",
    tags: ["iife", "modules", "encapsulation", "patterns"],
    relatedQuestionIds: ["js-closures", "js-lexical-scope", "js-class-vs-function"],
    estimatedReadMinutes: 4,
    frontendVersions: ["ES2023"],
  },
  "js-memory-leaks-closures": {
    slug: "js-closure-memory-leaks",
    difficulty: "hard",
    priority: "high",
    tags: ["closures", "memory", "garbage-collection", "performance"],
    relatedQuestionIds: ["js-closures", "js-execution-context", "js-object-copy"],
    estimatedReadMinutes: 6,
    frontendVersions: ["ES2023"],
  },
};

export const jsScopeClosuresVisualizations: Record<string, Diagram> = {
  "js-closures": {
    type: "layers",
    title: "A closure is a function plus its captured environment",
    data: [
      {
        label: "createCounter environment — survives the return",
        color: "primary",
        children: [
          { label: "count binding — live, mutable" },
          { label: "start parameter — captured value" },
          { label: "outer scope reference — module" },
        ],
      },
      {
        label: "Returned methods — share one environment",
        color: "info",
        children: [
          { label: "increment() — writes count" },
          { label: "read() — reads count" },
          { label: "fresh factory call — new environment" },
        ],
      },
    ],
  },
  "js-execution-context": {
    type: "layers",
    title: "Anatomy of an execution context",
    data: [
      {
        label: "Execution context — one per invocation",
        color: "primary",
        children: [
          { label: "VariableEnvironment — var, function declarations" },
          { label: "LexicalEnvironment — let, const, class, outer ref" },
          { label: "ThisBinding — resolved from the call site" },
          { label: "Arguments and parameters — per call" },
        ],
      },
      {
        label: "Creation phase — scan before running",
        color: "warning",
        children: [
          { label: "register declarations and hoist" },
          { label: "instantiate function objects" },
          { label: "resolve scope chain and this" },
        ],
      },
      {
        label: "Execution phase — evaluate statements",
        color: "success",
        children: [
          { label: "assign values in source order" },
          { label: "initialize let and const bindings" },
          { label: "invoke functions, push new contexts" },
        ],
      },
    ],
  },
  "js-lexical-scope": {
    type: "hierarchy",
    title: "Scope chain resolved from the definition site",
    data: [
      {
        label: "Global scope — globalThis",
        color: "muted",
        children: [
          {
            label: "Module scope — file bindings",
            color: "info",
            children: [
              {
                label: "outer() scope — planet = Mars",
                color: "primary",
                children: [
                  {
                    label: "inner() scope — no local planet",
                    color: "success",
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  "js-closure-loop": {
    type: "graph",
    title: "var shares one binding, let creates one per iteration",
    data: {
      directed: true,
      nodes: [
        { id: "var-loop", label: "var loop", x: 8, y: 22, color: "warning" },
        { id: "one-binding", label: "one i binding", x: 33, y: 22, color: "warning" },
        { id: "three-callbacks", label: "3 callbacks", x: 60, y: 22, color: "info" },
        { id: "final-three", label: "all log 3", x: 86, y: 22, color: "warning" },
        { id: "let-loop", label: "let loop", x: 8, y: 76, color: "success" },
        { id: "per-iteration", label: "binding per iteration", x: 33, y: 76, color: "success" },
        { id: "captured-values", label: "0, 1, 2 captured", x: 60, y: 76, color: "info" },
        { id: "logs-correct", label: "logs 0, 1, 2", x: 86, y: 76, color: "success" },
      ],
      edges: [
        { from: "var-loop", to: "one-binding", label: "shares", directed: true },
        { from: "one-binding", to: "three-callbacks", label: "captured by", directed: true },
        { from: "three-callbacks", to: "final-three", label: "read later", directed: true },
        { from: "let-loop", to: "per-iteration", label: "fresh", directed: true },
        { from: "per-iteration", to: "captured-values", label: "snapshot", directed: true },
        { from: "captured-values", to: "logs-correct", label: "read later", directed: true },
      ],
      highlightPath: ["var-loop", "one-binding", "three-callbacks", "final-three"],
    },
  },
  "js-iife-modules": {
    type: "flow",
    title: "How an IIFE creates a private module",
    direction: "horizontal",
    data: [
      { label: "Function expression\nwrapped in parens", color: "info" },
      { label: "Invoked immediately\nruns once", color: "primary" },
      { label: "Private scope\nlocals hidden", color: "accent" },
      { label: "Public API returned\nselected methods", color: "warning" },
      { label: "Global namespace\nstays clean", color: "success" },
    ],
  },
  "js-memory-leaks-closures": {
    type: "graph",
    title: "A long-lived listener keeps a closure graph alive",
    data: {
      directed: true,
      nodes: [
        { id: "root", label: "window (GC root)", x: 8, y: 50, color: "muted" },
        { id: "listener", label: "click listener", x: 32, y: 50, color: "warning" },
        { id: "closure", label: "handler closure", x: 56, y: 50, color: "accent" },
        { id: "state", label: "large state array", x: 82, y: 24, color: "warning" },
        { id: "node", label: "detached DOM node", x: 82, y: 76, color: "warning" },
        { id: "cleanup", label: "removeEventListener", x: 56, y: 86, color: "success" },
      ],
      edges: [
        { from: "root", to: "listener", label: "registers", directed: true },
        { from: "listener", to: "closure", label: "holds", directed: true },
        { from: "closure", to: "state", label: "captures", directed: true },
        { from: "closure", to: "node", label: "captures", directed: true },
        { from: "cleanup", to: "listener", label: "detaches", directed: true },
      ],
      highlightPath: ["root", "listener", "closure", "state"],
    },
  },
};
