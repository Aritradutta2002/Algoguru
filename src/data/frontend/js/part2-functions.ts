import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "../types";

export const jsTopicsPart2Functions: InterviewTopic[] = [
  {
    id: "js-functions-this",
    title: "Functions, this & Patterns",
    icon: "🧩",
    questions: [
      {
        id: "js-this-binding-rules",
        question: "Explain the `this` binding rules and their precedence in JavaScript.",
        answer: `\`this\` is decided by **how a function is called**, not where it was defined, using four rules in strict precedence: \`new\` binding, explicit binding through \`call\`/\`apply\`/\`bind\`, implicit binding through \`obj.method()\`, and default binding (\`undefined\` in strict mode, \`globalThis\` otherwise). Arrow functions opt out of all four rules and capture \`this\` lexically from the enclosing scope.

## Precedence Rules

1. **\`new\` binding:** calling \`new Fn()\` creates a fresh object, makes it \`this\` inside \`Fn\`, and returns it unless the constructor explicitly returns another object.
2. **Explicit binding:** \`fn.call(ctx, ...)\`, \`fn.apply(ctx, [...])\`, and \`fn.bind(ctx)\` set \`this\` to \`ctx\`. A function already bound with \`bind\` ignores later attempts to override it.
3. **Implicit binding:** calling \`obj.method()\` sets \`this\` to \`obj\` — specifically the object *left of the final dot* (\`a.b.c()\` gives \`this === a.b\`).
4. **Default binding:** a plain call \`fn()\` uses \`undefined\` in strict mode or the global object in sloppy mode. Modules and class bodies are always strict.

The check runs top-down at **call time**: does the call use \`new\`? Then use the new instance. Otherwise is the function bound? Use the bound target. Otherwise is it called as a member? Use the owner. Otherwise use the default.

## Walkthrough

In the code panel, \`whoAmI()\` is a plain call in strict mode, so \`this\` is \`undefined\` and it returns the fallback string. \`user.regular()\` uses implicit binding, so \`this\` is \`user\` and it returns \`'Asha'\`. Assigning \`const detached = user.regular\` severs the link to \`user\`: \`detached()\` is a plain call and returns the fallback again. \`.call({ name: 'Ravi' })\` uses explicit binding, and \`new whoAmI()\` uses \`new\` binding. Inside the \`Counter\` class, the arrow function field \`increment\` captures the instance from the constructor scope, so extracting \`const inc = c.increment\` still works when called bare.

## Binding Rules at a Glance

| Call form | \`this\` value | Gotcha |
|---|---|---|
| \`new Fn()\` | New instance | Ignored if Fn returns an object |
| \`fn.call(ctx)\` | \`ctx\` | Ignored on an already bound function |
| \`fn.bind(ctx)()\` | \`ctx\` | Bound \`this\` is permanent |
| \`obj.method()\` | \`obj\` | Depends on the last dot at call site |
| \`fn()\` | \`undefined\` (strict) / global | Sloppy mode leaks to \`window\` |
| Arrow function | Enclosing lexical \`this\` | Cannot be changed by call/apply/bind |

## Common Pitfalls

- **Detached methods:** passing \`obj.method\` as a callback loses \`obj\`. Wrap it as \`() => obj.method()\` or bind it.
- **Arrow functions as object or class methods:** \`arrow: () => this\` ignores the object; it captures the surrounding scope instead.
- **Nested regular functions:** a \`function\` inside a method gets its own \`this\`; use an arrow callback to keep the outer one.
- **Expecting rebinding after bind:** \`bound.call(other)\` silently keeps the original \`this\`.
- **Constructor returning primitives:** returning a string or number from \`new Fn()\` is ignored; only objects override the instance.

## Best Practices

- Prefer arrow functions for callbacks that must see the enclosing \`this\`, and regular methods for objects and classes.
- Use class fields with arrow functions for handlers passed to timers or event listeners.
- Prefer explicit parameters over relying on \`this\` in utility functions — it is easier to test and refactor.
- Keep \`'use strict'\` or ES modules enabled so accidental global \`this\` exposure fails loudly.

## Interview Soundbite

Check the call site: new beats explicit, explicit beats implicit, implicit beats default, and arrow functions ignore all of it in favor of lexical scope.`,
        code: `'use strict';

function whoAmI() { return this?.name ?? 'undefined'; }

const user = {
  name: 'Asha',
  regular() { return this.name; },
  arrow: () => this?.name ?? 'undefined', // lexical: module scope, no own this
};

console.log(whoAmI());                            // 'undefined' (default, strict)
console.log(user.regular());                      // 'Asha' (implicit)
const detached = user.regular;
console.log(detached());                          // 'undefined' — receiver lost
console.log(user.regular.call({ name: 'Ravi' })); // 'Ravi' (explicit)
console.log(new whoAmI().name);                   // undefined (new instance wins)

class Counter {
  count = 0;
  // Arrow class field captures the instance: safe to pass as a callback.
  increment = () => { this.count++; return this.count; };
}
const c = new Counter();
const inc = c.increment;
console.log(inc()); // 1 — still bound to the Counter instance`,
        codeLanguage: "javascript",
        explanation:
          "`this` is a call-site property resolved by precedence — new, explicit, implicit, then default — while arrow functions inherit it lexically and cannot be rebound.",
        followUpQuestions: [
          "What does `this` refer to inside an arrow function defined at module top level?",
          "How does a bound function behave when invoked with `new`?",
          "Why does `setTimeout(obj.method, 100)` lose `this`, and how do you fix it?",
          "What is the value of `this` in a class field arrow function?",
        ],
      },
      {
        id: "js-arrow-vs-regular",
        question: "What are the differences between arrow functions and regular functions?",
        answer: `Arrow functions are concise function expressions with **lexical \`this\`**, no own \`arguments\`, \`super\`, or \`new.target\`, no \`prototype\` property, and no constructor behavior — \`new\` throws on them. Regular functions receive a dynamic \`this\` at call time, own an \`arguments\` object, can be used as constructors, and function declarations are hoisted.

## Deeper Mechanics

An arrow function does not create its own execution context binding for \`this\`, \`arguments\`, \`super\`, or \`new.target\`; any reference resolves through the lexical scope chain to the nearest enclosing non-arrow function or module. That is why arrow functions are perfect for callbacks inside methods (\`array.map((x) => this.factor * x)\`) and terrible as object methods (\`{ value: 1, get: () => this.value }\` returns the outer \`this\`, not the object).

Because arrows have no \`prototype\` and no internal \`[[Construct]]\` method, they cannot be used with \`new\`, which makes them safe for callbacks that should never be mistaken for classes. They also cannot be generators: there is no \`*() => {}\` syntax. They *can* be \`async\`, and they still support default, rest, and destructured parameters.

Hoisting differs too. \`function greet() {}\` declarations are initialized before code runs in their scope, so they can be called earlier in the file. \`const greet = () => {}\` is a variable declaration: it exists in the temporal dead zone until its line executes, so calling it earlier throws a \`ReferenceError\`.

## Walkthrough

In the code panel, \`team.describe()\` uses a regular \`function\` callback inside \`map\`. That nested function gets its own \`this\`, which is \`undefined\` in strict mode, so it prints \`'A of unknown'\`. \`team.describeFixed()\` replaces the callback with an arrow, which inherits \`this\` from \`describeFixed\`, so it prints \`'A of Core'\` and \`'B of Core'\`. The lower half shows \`Point\` as a regular constructor used with \`new\`, while \`ArrowPoint\` must be called as a plain function and would throw a \`TypeError\` with \`new\`.

## Comparison

| Feature | Arrow function | Regular function |
|---|---|---|
| \`this\` | Lexical, captured from enclosing scope | Dynamic, set at call site |
| \`arguments\` | Not defined (use rest \`...args\`) | Own \`arguments\` object |
| \`new\` / \`prototype\` | Cannot construct; no \`prototype\` | Constructable; has \`prototype\` |
| \`super\` / \`new.target\` | Lexical only | Bound to the function |
| Hoisting | Variable rules (TDZ for \`const\`) | Declarations fully hoisted |
| Generators | Not supported | Supported |
| Best use | Callbacks, lexical \`this\`, short transforms | Methods, constructors, generators |

## Common Pitfalls

- **Arrow as an object method:** \`this\` points to the outer scope, not the object.
- **Using \`arguments\` inside an arrow:** it resolves to the enclosing function's \`arguments\`, which surprises readers; use rest parameters.
- **Trying to subclass or construct with arrows:** \`new arrowFn()\` throws because arrows lack \`[[Construct]]\`.
- **Event handlers that need the element:** arrow handlers do not get \`this\` bound to the element; use \`event.currentTarget\`.
- **Calling a const arrow before its declaration:** the temporal dead zone throws, unlike a hoisted function declaration.

## Best Practices

- Use regular methods in objects and classes, and arrow callbacks when you need the outer \`this\`.
- Prefer rest parameters over the \`arguments\` object in modern code.
- Use function declarations for top-level named helpers that benefit from hoisting and clear stack traces.
- Avoid mixing arrow and regular callbacks inside one method; it hides which \`this\` each line uses.

## Interview Soundbite

Arrows are lexical and lightweight — no this, no arguments, no new — while regular functions are full-featured callables with dynamic this, constructors, and hoisting.`,
        code: `const team = {
  name: 'Core',
  members: ['A', 'B'],

  // Regular method: this is team when called as team.describe().
  describe() {
    return this.members.map(function (m) {
      // Nested regular function gets its own this (undefined in strict mode).
      return m + ' of ' + (this?.name ?? 'unknown');
    });
  },

  // Arrow callback inherits this from describeFixed's lexical scope.
  describeFixed() {
    return this.members.map((m) => m + ' of ' + this.name);
  },
};

console.log(team.describe());      // ['A of unknown', 'B of unknown']
console.log(team.describeFixed()); // ['A of Core', 'B of Core']

// Regular functions can be constructors; arrows cannot.
function Point(x, y) { this.x = x; this.y = y; }
const p = new Point(1, 2);
const ArrowPoint = (x, y) => ({ x, y });
console.log(p.x, ArrowPoint(3, 4).y);
// new ArrowPoint(1, 2); // TypeError: ArrowPoint is not a constructor`,
        codeLanguage: "javascript",
        explanation:
          "Arrow functions trade dynamic `this`, `arguments`, and constructability for lexical binding and brevity, so they shine as callbacks and fail as methods or constructors.",
        followUpQuestions: [
          "Why can't arrow functions be used with `new`?",
          "How do arrow functions behave inside a class constructor?",
          "What happens if you reference `arguments` inside an arrow function?",
          "When would you deliberately choose a function expression over an arrow?",
        ],
      },
      {
        id: "js-call-apply-bind",
        question: "Explain call, apply, and bind — and implement a bind polyfill that supports `new`.",
        answer: `\`call\` and \`apply\` invoke a function immediately with a chosen \`this\` — \`call\` takes arguments individually, \`apply\` takes an array-like. \`bind\` does not invoke anything: it returns a new function with \`this\` permanently fixed and optional preset arguments. The bound \`this\` cannot be overridden, except that invoking the bound function with \`new\` ignores it and constructs from the original function.

## Deeper Mechanics

All three are methods on \`Function.prototype\` and work on any callable. \`call(thisArg, ...args)\` and \`apply(thisArg, argsArray)\` are essentially interchangeable invokers; \`apply\` is handy when arguments already exist as an array or when using \`Math.max.apply(null, numbers)\`. In modern code you often replace \`apply\` with spread: \`fn.call(ctx, ...args)\`. In strict mode, a \`null\` or \`undefined\` \`thisArg\` stays as-is; in sloppy mode it is replaced with the global object.

\`bind\` returns an **exotic bound function**. Its \`this\` is locked: calling \`bound.call(other)\` silently keeps the original target. Preset arguments are prepended to later arguments. Crucially, the spec says a bound function has no \`prototype\` of its own, yet when called with \`new\`, the \`thisArg\` is ignored, the original function's \`prototype\` is used to create the instance, and the result behaves like \`new Original(...presetArgs, ...laterArgs)\`. That is why a faithful polyfill must detect constructor calls with \`this instanceof bound\` and link prototypes via \`Object.create\`.

## Walkthrough

The polyfill in the code panel saves \`target = this\`, validates that it is callable, and returns \`bound\`. When \`bound\` runs, \`this instanceof bound\` tells us whether it was called with \`new\`. For constructor calls we use the new instance as \`this\`, copy \`target.prototype\` onto \`bound.prototype\` so \`dev instanceof Person\` is true, and honor an object returned by the constructor. For normal calls we apply \`thisArg\` and merge preset arguments with later ones.

## call vs apply vs bind

| Method | Invokes now? | Arguments | Return value | \`this\` behavior |
|---|---|---|---|---|
| \`call\` | Yes | Comma-separated | Function result | Fixed for this call |
| \`apply\` | Yes | Array-like | Function result | Fixed for this call |
| \`bind\` | No | Preset + later args | New bound function | Permanently fixed (except \`new\`) |

## Common Pitfalls

- **\`bind\` plus \`new\`:** the bound \`this\` is ignored for construction; a naive polyfill that always applies \`thisArg\` breaks \`new\`.
- **Forgetting \`instanceof\` inheritance:** without copying \`prototype\`, \`instanceof\` returns \`false\`.
- **Returning the primitive result from a constructor:** when called with \`new\` and the function returns a primitive, return the new instance, not the primitive.
- **Trying to rebind a bound function:** \`bound.call(otherCtx)\` does nothing; create a fresh binding if you need a different receiver.
- **Overusing \`bind\`:** each call creates a new function; binding once in a constructor or class field avoids repeated allocations.

## Best Practices

- Use \`bind\` to fix receivers for callbacks passed to timers, event emitters, or third-party APIs.
- Use class field arrows instead of manual binding in React class components and modern classes.
- Use \`call\` or \`apply\` for borrow-a-method patterns such as \`Array.prototype.slice.call(arrayLike)\`.
- Remember native \`bind\` also forwards \`new.target\` and \`length\`; in production rely on the built-in.

## Interview Soundbite

call and apply borrow a function for one call (spread args vs array args), bind creates a permanently bound function, and new on a bound function ignores the bound this and constructs normally.`,
        code: `Function.prototype.myBind = function (thisArg, ...presetArgs) {
  if (typeof this !== 'function') throw new TypeError('Bind needs a function');
  const target = this;

  function bound(...laterArgs) {
    // \`new bound()\` ignores thisArg and uses the fresh instance as this.
    const isNew = this instanceof bound;
    const context = isNew ? this : thisArg;
    const result = target.apply(context, [...presetArgs, ...laterArgs]);
    if (!isNew) return result;
    // Constructors returning an object override the new instance.
    return (typeof result === 'object' && result !== null) ? result : this;
  }

  // Preserve prototype chain so \`new bound() instanceof target\` is true.
  if (target.prototype) bound.prototype = Object.create(target.prototype);
  return bound;
};

function Person(name, role) { this.name = name; this.role = role; }
const Dev = Person.myBind(null, 'Asha');
const dev = new Dev('Engineer');
console.log(dev.name, dev.role, dev instanceof Person); // Asha Engineer true

function greet(greeting, punct) { return greeting + ', ' + this.name + punct; }
const hi = greet.myBind({ name: 'Ravi' }, 'Hi');
console.log(hi('!')); // Hi, Ravi!`,
        codeLanguage: "javascript",
        explanation:
          "call and apply invoke immediately with an explicit receiver, bind returns a permanently bound function, and a correct bind polyfill must detect new-invocation, preserve prototypes, and honor returned objects.",
        followUpQuestions: [
          "What happens when you call `boundFn.call(otherThis)` on a bound function?",
          "How would you detect a constructor call inside a bind polyfill?",
          "Why does `this instanceof bound` work when `bound.prototype` inherits from the target?",
          "When would you choose apply over spread arguments?",
        ],
      },
      {
        id: "js-currying-partial",
        question:
          "What is the difference between currying and partial application? Implement a generic curry function.",
        answer: `Currying transforms a function of several arguments into a chain of single-argument functions, so \`f(a, b, c)\` becomes \`f(a)(b)(c)\`. Partial application fixes some arguments now and returns a function awaiting the rest, possibly several at a time. A generic \`curry\` collects arguments across calls until it has at least \`fn.length\` of them, then invokes the original function.

## Deeper Mechanics

A hand-curried function bakes the nesting into its definition. A **generic** \`curry\` reads the original function's declared arity from \`fn.length\`, which counts parameters before the first default value or rest parameter. Each call appends its arguments to the collected list. Return a new collector while \`args.length < fn.length\`, and when enough arguments have arrived call \`fn.apply(this, args)\` and return the result. Because the collector closes over \`args\`, every intermediate function remembers what was already supplied.

Partial application is less rigid: it may bind any subset of arguments, often the leading ones, and invoke with the rest later. \`fn.bind(null, preset)\` is JavaScript's built-in partial application. Libraries like Lodash allow placeholders so you can fix non-leading arguments.

Why use currying in practice? It enables point-free composition (\`const double = multiply(2)\`), reusable configured functions, dependency injection in functional code, and easy unit testing of small unary steps. It also pairs well with \`map\`, \`filter\`, and function pipelines.

## Walkthrough

In the code panel, \`curry(volume)\` sees \`fn.length === 3\`. Calling \`curriedVolume(2)\` returns a collector with \`[2]\`; calling that with \`3\` returns another collector with \`[2, 3]\`; calling with \`4\` reaches arity three and returns \`24\`. Because collectors accept any number of arguments, \`curriedVolume(2, 3)(4)\` and \`curriedVolume(2)(3, 4)\` also return \`24\`. The \`partial\` helper fixes \`10\` as the width and multiplies by any later height, returning \`50\` for \`area(5)\`.

## Currying vs Partial Application

| Aspect | Currying | Partial application |
|---|---|---|
| Shape | \`f(a)(b)(c)\` | \`f(a, b)\` returning \`g(c)\` |
| Arguments per step | One in strict currying | Any subset |
| Arity source | \`fn.length\` for generic curry | Chosen by caller |
| Built-in support | None | \`Function.prototype.bind\` |
| Typical use | Composition, reusable unary functions | Pre-configuring options |

## Common Pitfalls

- **Default or rest parameters:** \`function f(a, b = 1) {}\` has \`length\` 1, so currying stops early; \`(...args)\` has \`length\` 0.
- **Zero-arity functions:** \`fn.length === 0\` means generic curry invokes immediately instead of waiting for an argument.
- **Losing \`this\`:** pass \`this\` through with \`fn.apply(this, args)\` so curried methods still work when attached to objects.
- **Assuming strict unary currying:** most generic implementations accept multiple arguments per call, which surprises interviewers expecting one-at-a-time.
- **Memory growth:** each curried call creates a closure holding collected arguments; avoid caching infinite chains.

## Best Practices

- Use a generic curry that checks \`args.length >= fn.length\` and preserves \`this\`.
- Define explicit arity on functions you plan to curry; avoid default parameters before the final positional parameter.
- Use \`bind\` or a tiny \`partial\` helper when you only need to pre-fill arguments.
- In interview code, mention placeholder support as an extension and keep the core implementation small and readable.

## Interview Soundbite

Currying turns an N-arity function into nested unary calls, partial application fixes any subset of arguments, and generic curry simply collects arguments until fn.length is satisfied.`,
        code: `function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) {
      return fn.apply(this, args);
    }
    return function (...next) {
      return curried.apply(this, [...args, ...next]);
    };
  };
}

function volume(l, w, h) { return l * w * h; }
const curriedVolume = curry(volume);

console.log(curriedVolume(2)(3)(4));   // 24
console.log(curriedVolume(2, 3)(4));   // 24 — accepts several args per call
console.log(curriedVolume(2)(3, 4));   // 24

// Partial application with bind fixes leading arguments.
const withBase = volume.bind(null, 2);
console.log(withBase(3, 4));           // 24

// Tiny explicit partial helper
const partial = (fn, ...preset) => (...rest) => fn(...preset, ...rest);
const area = partial((w, h) => w * h, 10);
console.log(area(5));                  // 50`,
        codeLanguage: "javascript",
        explanation:
          "Currying nests single-argument calls while partial application pre-fills any subset of arguments, and a generic curry uses fn.length to decide when to invoke the original function.",
        followUpQuestions: [
          "What does fn.length return for a function with default or rest parameters?",
          "How would you support placeholders in a curry implementation?",
          "How does currying help with function composition?",
          "Why might currying a method break `this` if not handled carefully?",
        ],
      },
      {
        id: "js-debounce-throttle",
        question: "Implement debounce and throttle, and explain when to use each.",
        answer: `**Debounce** postpones a function until \`wait\` milliseconds have passed since the last call, collapsing a burst into one trailing invocation. **Throttle** guarantees at most one invocation per \`wait\` milliseconds, firing on a steady cadence. Use debounce for search inputs, autosave, and validation; use throttle for scroll, pointer, and resize handlers that must stay responsive while events fire continuously.

## Deeper Mechanics

Both are closures that wrap a callback with timing state. Debounce keeps one timer id: every new call clears the previous timer and schedules a fresh one. If calls stop, the timer finally fires with the most recent arguments and preserved \`this\`. Options usually include **leading** (fire immediately on the first call) and **trailing** (fire after the quiet period, the default), plus a \`cancel()\` method for cleanup.

Throttle keeps the timestamp of the last execution. When an event arrives, compute \`remaining = wait - (now - last)\`. If \`remaining <= 0\`, invoke immediately and reset the clock; otherwise schedule a trailing timer so the final event is not dropped. With \`{ leading: true, trailing: true }\` you get an immediate response and a final update. Without a trailing timer, a throttle is simple but loses the last event in a burst.

## Walkthrough

In the code panel, \`debounce(fn, 300)\` receives calls for \`'a'\`, \`'ab'\`, and \`'abc'\` in quick succession. Each call clears the pending timer, so only the last one survives and logs \`'search abc'\` 300 ms after the final keystroke. \`throttle(fn, 200)\` fires immediately on the first scroll event, then ignores events for 200 ms while scheduling one trailing call with the latest \`window.scrollY\`. The \`cancel\` method on the debounced function clears pending work during teardown.

## Debounce vs Throttle

| Aspect | Debounce | Throttle |
|---|---|---|
| Firing pattern | Once after activity stops | At most once per interval |
| Burst of 10 events | Usually 1 call (trailing) | About 1 call per \`wait\` |
| Best for | Search, autosave, validation | Scroll, pointer, resize, drag |
| Typical options | \`leading\`, \`trailing\`, \`maxWait\` | \`leading\`, \`trailing\` |
| Perceived latency | Waits for pause | Feels immediate |

## Common Pitfalls

- **Losing \`this\` and arguments:** always forward \`fn.apply(this, args)\`; arrow wrappers capture the wrong receiver.
- **No cleanup:** a pending trailing timer can fire after a component unmounts or an input changes; expose \`cancel()\` or \`flush()\`.
- **Using debounce where responsiveness matters:** dragging or scrolling that waits for a pause feels broken — throttle instead.
- **Expecting exact intervals:** timers are clamped and delayed by main-thread work.
- **Using debounce for request ordering:** it does not cancel an in-flight fetch; combine with \`AbortController\` so the latest query wins.

## Best Practices

- Choose trailing debounce for inputs and leading throttle for immediate visual feedback like button double-click guards.
- Return \`cancel\`, \`flush\`, and optionally a promise from the debounced function for awaiting the final call.
- Keep \`wait\` values reasonable: 150–300 ms for search, 16–100 ms for scroll-driven UI.
- Prefer \`IntersectionObserver\` or \`ResizeObserver\` over scroll and resize throttling where the API fits.
- In React, memoize the wrapped function with \`useRef\`/\`useMemo\` and cancel it in the effect cleanup.

## Interview Soundbite

Debounce waits for silence and fires once with the latest call; throttle spaces calls out at a fixed rate — pick debounce for inputs and throttle for continuous streams.`,
        code: `function debounce(fn, wait = 300) {
  let timer;
  function debounced(...args) {
    clearTimeout(timer); // reset the quiet period on every call
    timer = setTimeout(() => {
      timer = undefined;
      fn.apply(this, args);
    }, wait);
  }
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}

function throttle(fn, wait = 200) {
  let last = 0;
  let timer;
  return function throttled(...args) {
    const remaining = wait - (Date.now() - last);
    if (remaining <= 0) {
      last = Date.now();
      fn.apply(this, args);
    } else if (!timer) {
      // Trailing call so the final event in a burst is not lost.
      timer = setTimeout(() => {
        timer = undefined;
        last = Date.now();
        fn.apply(this, args);
      }, remaining);
    }
  };
}

const onSearch = debounce((q) => console.log('search', q), 300);
onSearch('a'); onSearch('ab'); onSearch('abc'); // logs once: 'search abc'

const onScroll = throttle(() => console.log('scroll', window.scrollY), 200);
window.addEventListener('scroll', onScroll, { passive: true });`,
        codeLanguage: "javascript",
        explanation:
          "Debounce collapses a burst of calls into a single trailing invocation after quiet time, while throttle guarantees a steady maximum call rate with optional leading and trailing execution.",
        followUpQuestions: [
          "How would you add a leading option to debounce?",
          "What is the maxWait option in Lodash debounce and when do you need it?",
          "How do debounce and throttle differ for async search requests?",
          "How would you clean up a debounced handler in a React effect?",
        ],
      },
      {
        id: "js-modules-memoize",
        question:
          "How do IIFEs and module formats (CommonJS, AMD, ES Modules) use closures — and how do you implement memoize?",
        answer: `An **IIFE** runs a function immediately to create a private scope for data that should not leak globally. **CommonJS** wraps each file in a function receiving \`exports\`, \`require\`, \`module\`, \`__filename\`, and \`__dirname\`, then caches the module's \`module.exports\` after first evaluation. **AMD** loads modules asynchronously through \`define\` and \`require\`. **ES Modules** are static, strict, deferred, singletons, and expose live read-only bindings. \`memoize\` uses the same closure idea in reverse: it keeps a private cache so repeated calls with the same arguments return a stored result.

## Deeper Mechanics

Every module system is solving two problems: **scope isolation** and **dependency resolution**. An IIFE (\`(function () { ... })();\`) uses a function body as a private namespace; variables declared inside vanish unless explicitly exported onto a returned object or the global. CommonJS runs modules at load time, resolving \`require\` synchronously, and stores the result in a cache keyed by resolved filename, so every importer gets the same object instance. AMD wraps dependencies in \`define(['a'], function (a) { ... })\` for browser environments that needed async loading before native modules existed. ES Modules parse imports and exports before execution, allow static analysis and tree-shaking, support circular dependencies through live bindings, and execute once per module URL.

Memoization is a closure holding a cache. A correct implementation must decide the cache key carefully: a \`Map\` keyed by the first argument works for single-argument functions, while multi-argument functions need a serialization strategy or nested maps. \`WeakMap\` is ideal when the key is an object, because entries disappear when the object is garbage-collected. Caching only makes sense for pure, deterministic, reasonably expensive functions.

## Walkthrough

In the code panel, the IIFE returns \`{ inc, value }\` while keeping \`count\` private in its closure. \`memoize(fn, keyFn)\` serializes arguments with \`JSON.stringify\` by default, checks \`cache.has(key)\`, and stores each computed result. Calling \`slowSquare(9)\` twice returns \`81\` both times, but the inner function runs only once, so \`calls\` stays \`1\`.

## Module Formats Compared

| Format | Scope wrapper | Loading | Binding semantics | Notes |
|---|---|---|---|---|
| IIFE | Function body | Immediate inline | Manual export | Pre-module global isolation |
| CommonJS | \`(exports, require, module, ...)\` | Synchronous | Value copy / object ref | Node default; cached per file |
| AMD | \`define\` factory | Asynchronous | Factory return | Legacy browser loaders |
| ES Modules | Module records | Async/deferred | Live read-only bindings | Static, tree-shakeable, strict |

## Common Pitfalls

- **Memoizing functions with object or array arguments** using \`String(args)\` causes key collisions like \`[1, 2]\` vs \`[12]\`.
- **Unbounded caches** grow forever; use an LRU strategy or \`WeakMap\` for object keys.
- **Memoizing impure functions** returns stale results when external state, \`this\`, or time changes.
- **Serializing big arguments** with \`JSON.stringify\` can cost more than the computation itself.
- **CommonJS destructuring and mutation:** exporting a primitive then reassigning it does not update importers; ESM live bindings do.
- **Assuming ESM and CJS share instances** in Node without checking package configuration can cause dual-package hazards.

## Best Practices

- Prefer ES Modules for browser and modern Node code; use dynamic \`import()\` for code splitting.
- Keep IIFEs for tiny scripts or build output where modules are unavailable.
- Accept a custom key resolver in \`memoize\`, and use \`WeakMap\` when arguments are objects.
- Expose \`cache.clear()\` or use \`memoizeOne\`/LRU for long-lived processes.
- Preserve \`this\` by invoking the original with \`fn.apply(this, args)\`.

## Interview Soundbite

Modules are closures that isolate state and expose only an export surface, and memoization is a closure that trades memory for speed by caching results keyed by arguments.`,
        code: `// IIFE: private state, nothing leaked to the global scope
const counter = (() => {
  let count = 0; // captured by the closure, unreachable from outside
  return { inc: () => ++count, value: () => count };
})();
counter.inc();
counter.inc();
console.log(counter.value()); // 2

// memoize: closure-held cache keyed by serialized arguments
function memoize(fn, keyFn = (...args) => JSON.stringify(args)) {
  const cache = new Map();
  function memoized(...args) {
    const key = keyFn(...args);
    if (cache.has(key)) return cache.get(key);
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  }
  memoized.clear = () => cache.clear();
  return memoized;
}

let calls = 0;
const slowSquare = memoize((n) => {
  calls++;
  return n * n;
});

console.log(slowSquare(9), slowSquare(9), calls); // 81 81 1
slowSquare.clear(); // drop cached results when inputs or policy change`,
        codeLanguage: "javascript",
        explanation:
          "IIFEs and module systems use function scopes and closures to keep state private and expose a controlled API, while memoization keeps a private cache inside a closure to skip repeated computation.",
        followUpQuestions: [
          "How does CommonJS cache modules, and how do ES module live bindings differ?",
          "Why is a WeakMap often better than a Map for memoizing by object key?",
          "How does ES module tree-shaking work?",
          "What happens if a memoized function is called with the same object mutated between calls?",
        ],
      },
    ],
  },
];

export const jsMetaPart2Functions: Record<string, FrontendQuestionMeta> = {
  "js-this-binding-rules": {
    slug: "js-this-binding-rules-precedence",
    difficulty: "hard",
    priority: "very-high",
    tags: ["this", "binding", "strict-mode", "functions", "classes"],
    relatedQuestionIds: ["js-arrow-vs-regular", "js-call-apply-bind", "js-debounce-throttle"],
    estimatedReadMinutes: 6,
    frontendVersions: ["ES2023"],
  },
  "js-arrow-vs-regular": {
    slug: "js-arrow-functions-vs-regular-functions",
    difficulty: "easy",
    priority: "high",
    tags: ["arrow-functions", "this", "functions", "es6"],
    relatedQuestionIds: ["js-this-binding-rules", "js-call-apply-bind", "js-currying-partial"],
    estimatedReadMinutes: 4,
    frontendVersions: ["ES2023"],
  },
  "js-call-apply-bind": {
    slug: "js-call-apply-bind-polyfill",
    difficulty: "hard",
    priority: "high",
    tags: ["call", "apply", "bind", "polyfill", "this"],
    relatedQuestionIds: ["js-this-binding-rules", "js-arrow-vs-regular", "js-currying-partial"],
    estimatedReadMinutes: 6,
    frontendVersions: ["ES2023"],
  },
  "js-currying-partial": {
    slug: "js-currying-vs-partial-application",
    difficulty: "medium",
    priority: "very-high",
    tags: ["currying", "partial-application", "closures", "functions", "functional"],
    relatedQuestionIds: ["js-call-apply-bind", "js-modules-memoize", "js-this-binding-rules"],
    estimatedReadMinutes: 5,
    frontendVersions: ["ES2023"],
  },
  "js-debounce-throttle": {
    slug: "js-debounce-vs-throttle-implementation",
    difficulty: "medium",
    priority: "very-high",
    tags: ["debounce", "throttle", "timers", "closures", "performance"],
    relatedQuestionIds: ["js-timers-starvation", "js-currying-partial", "js-dom-reflow"],
    estimatedReadMinutes: 5,
    frontendVersions: ["ES2023"],
  },
  "js-modules-memoize": {
    slug: "js-iife-commonjs-esm-memoize-closures",
    difficulty: "easy",
    priority: "medium",
    tags: ["modules", "iife", "commonjs", "es-modules", "memoize", "closures"],
    relatedQuestionIds: ["js-currying-partial", "js-memory-gc-leaks", "js-arrow-vs-regular"],
    estimatedReadMinutes: 5,
    frontendVersions: ["ES2023"],
  },
};

export const jsVisualizationsPart2Functions: Record<string, Diagram> = {
  "js-this-binding-rules": {
    type: "hierarchy",
    title: "How `this` Is Resolved at the Call Site",
    data: [
      {
        label: "Call site `this` — checked top-down in precedence order",
        color: "primary",
        children: [
          { label: "new Fn() — newly created instance", color: "success" },
          { label: "call / apply / bind — explicit receiver", color: "info" },
          { label: "obj.method() — object left of final dot", color: "accent" },
          { label: "Plain fn() — undefined (strict) or globalThis", color: "warning" },
          { label: "Arrow function — lexical, ignores all rules above", color: "muted" },
        ],
      },
    ],
  },
  "js-arrow-vs-regular": {
    type: "table-visual",
    title: "Arrow Functions vs Regular Functions",
    data: [
      {
        label: "`this` Binding",
        color: "primary",
        children: [
          { label: "Arrow: lexical, captured from enclosing scope" },
          { label: "Regular: dynamic, set by call site" },
          { label: "Arrow wins for callbacks inside methods" },
        ],
      },
      {
        label: "`arguments` Object",
        color: "info",
        children: [
          { label: "Arrow: none, resolves to outer function" },
          { label: "Regular: own array-like arguments" },
          { label: "Use rest parameters (...args) instead" },
        ],
      },
      {
        label: "`new` and `prototype`",
        color: "accent",
        children: [
          { label: "Arrow: no prototype, not constructable" },
          { label: "Regular: constructable with new" },
          { label: "`new arrowFn()` throws TypeError" },
        ],
      },
      {
        label: "Hoisting and Syntax",
        color: "success",
        children: [
          { label: "Function declarations hoist fully" },
          { label: "const arrow sits in temporal dead zone" },
          { label: "Arrows cannot be generators" },
        ],
      },
      {
        label: "Super and new.target",
        color: "warning",
        children: [
          { label: "Arrow: lexical only" },
          { label: "Regular: bound to the function" },
          { label: "Arrow inherits them in class fields" },
        ],
      },
    ],
  },
  "js-call-apply-bind": {
    type: "table-visual",
    title: "call vs apply vs bind",
    data: [
      {
        label: "fn.call(ctx, a, b)",
        color: "primary",
        children: [
          { label: "Invokes immediately" },
          { label: "Arguments listed individually" },
          { label: "Returns the function result" },
          { label: "this fixed for this call only" },
        ],
      },
      {
        label: "fn.apply(ctx, [a, b])",
        color: "info",
        children: [
          { label: "Calls target right away" },
          { label: "Arguments passed as array-like" },
          { label: "Returns invoked value directly" },
          { label: "Classic Math.max.apply(null, nums)" },
        ],
      },
      {
        label: "fn.bind(ctx, a)",
        color: "accent",
        children: [
          { label: "Returns a new bound function" },
          { label: "Preset args prepended later" },
          { label: "this permanently fixed" },
          { label: "new bound() ignores bound this" },
        ],
      },
    ],
  },
  "js-currying-partial": {
    type: "flow",
    title: "Generic curry(volume) Reaching Arity 3",
    direction: "horizontal",
    data: [
      {
        label: "curry(volume)\nRead fn.length = 3",
        color: "primary",
        children: [{ label: "Wrapper closes over fn" }],
      },
      {
        label: "curried(2)\n1 < 3 args",
        color: "info",
        children: [{ label: "Return collector holding [2]" }],
      },
      {
        label: "collector(3)\n2 < 3 args",
        color: "accent",
        children: [{ label: "New collector holding [2, 3]" }],
      },
      {
        label: "collector(4)\n3 >= 3 args",
        color: "success",
        children: [{ label: "Invoke fn.apply(this, [2, 3, 4])" }],
      },
      {
        label: "Result 24\n2 × 3 × 4",
        color: "muted",
        children: [{ label: "Or pass (2, 3)(4) in any grouping" }],
      },
    ],
  },
  "js-debounce-throttle": {
    type: "graph",
    title: "Debounce vs Throttle on a Burst of Events",
    data: {
      nodes: [
        { id: "e0", label: "0ms", x: 5, y: 14, color: "primary" },
        { id: "e1", label: "100", x: 21, y: 14, color: "primary" },
        { id: "e2", label: "200", x: 37, y: 14, color: "primary" },
        { id: "e3", label: "300", x: 53, y: 14, color: "primary" },
        { id: "deb", label: "deb", x: 84, y: 40, color: "success" },
        { id: "th0", label: "th0", x: 10, y: 82, color: "warning" },
        { id: "th250", label: "th250", x: 52, y: 82, color: "warning" },
      ],
      edges: [
        { from: "e0", to: "e1", label: "100ms", directed: true },
        { from: "e1", to: "e2", label: "100ms", directed: true },
        { from: "e2", to: "e3", label: "100ms", directed: true },
        { from: "e0", to: "th0", label: "leading fire", directed: true },
        { from: "e0", to: "th250", label: "250ms window", directed: true },
        { from: "e3", to: "deb", label: "quiet 250ms → fire at 550ms", directed: true },
      ],
      directed: true,
      highlightPath: ["e2", "e3", "deb"],
    },
  },
  "js-modules-memoize": {
    type: "hierarchy",
    title: "Closures in Practice: Modules and Memoize",
    data: [
      {
        label: "Closure-private state — shared by modules and caches",
        color: "primary",
        children: [
          { label: "IIFE — runs once, returns public API", color: "accent" },
          { label: "CommonJS — function wrapper + module cache", color: "info" },
          { label: "AMD — define() factory loaded asynchronously", color: "muted" },
          { label: "ES Modules — static, live bindings, singleton", color: "success" },
          { label: "Memoize — Map or WeakMap cache inside closure", color: "warning" },
        ],
      },
    ],
  },
};
