import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "../types";

/**
 * JavaScript fundamentals: the type system, declarations, equality and the
 * engine behaviours that interviewers probe before anything else.
 */
export const jsFundamentalsTopic: InterviewTopic = {
  id: "js-fundamentals",
  title: "JavaScript Fundamentals & Types",
  icon: "🟨",
  questions: [
    {
      id: "js-types-coercion",
      question:
        "What is the difference between primitive and reference types, and how does JavaScript coerce values?",
      answer: [
        "JavaScript has **seven primitive types** — `string`, `number`, `boolean`, `null`, `undefined`, `symbol` and `bigint` — which are immutable and copied by value. Everything else is an **object**, and a variable holds a reference to it, so assignment copies the reference rather than the data. Coercion is the engine's automatic conversion between types, driven by abstract operations such as `ToPrimitive`, `ToNumber` and `ToString`; the operator decides which operation runs.",
        "",
        "## Values versus references",
        "Primitives live directly in the binding: `let a = 10; let b = a;` gives two independent values, so incrementing `b` never touches `a`. Objects — including arrays and functions — are heap allocations, so `const user = { name: 'Ada' }; const alias = user;` makes both names point at the same object, and `alias.name = 'Grace'` is visible through `user`. Primitives are immutable: `'abc'.toUpperCase()` returns a new string instead of editing the original. Property access on a primitive briefly **boxes** it in a wrapper object (`String`, `Number`, `Boolean`), which is why `'abc'.length` works. Two `typeof` quirks survive from 1995: `typeof null` is `'object'`, and `typeof function` is `'function'` even though functions are objects.",
        "",
        "## Coercion is a protocol, not magic",
        "`ToBoolean` has a fixed falsy set: `false`, `0`, `-0`, `0n`, `''`, `null`, `undefined` and `NaN`. Everything else is truthy — including `[]` and `{}`. `ToPrimitive` takes a hint and consults `Symbol.toPrimitive` first, then `valueOf`, then `toString`. For `+` the default hint behaves like number for ordinary objects, but if either operand becomes a string the result is concatenation. The arithmetic operators `-`, `*`, `/` and `%` always convert with `ToNumber`. Some results surprise people: `Number('')` is `0`, `Number(' 12 ')` is `12`, `Number('12px')` is `NaN`, `Number(null)` is `0`, `Number(undefined)` is `NaN`, `Number([])` is `0` and `Number([5])` is `5`.",
        "",
        "## Walkthrough and comparison",
        "`'5' + 2` produces `'52'` because `+` sees a string operand. `'5' - 2` produces `3` because `-` forces numeric conversion. `[] == false` is `true`: the array becomes `''`, then `0`, and `false` also becomes `0`. `[] + {}` is `'[object Object]'` because both sides are stringified. A custom `valueOf` changes arithmetic, while `Symbol.toPrimitive` overrides both `valueOf` and `toString` and receives the hint directly.",
        "",
        "The same rules explain these cases:",
        "| Expression | Result | Reason |",
        "| --- | --- | --- |",
        "| `'5' + 2` | `'52'` | string concatenation |",
        "| `'5' - 2` | `3` | numeric subtraction |",
        "| `[] == false` | `true` | both convert to `0` |",
        "| `null == 0` | `false` | `null` only loosely equals `undefined` |",
        "| `NaN === NaN` | `false` | `NaN` is never equal to itself |",
        "",
        "## Common pitfalls",
        "- `+` is overloaded for addition and concatenation, so one string operand changes the whole expression.",
        "- `NaN` is the only value not equal to itself; use `Number.isNaN` instead of `=== NaN`.",
        "- Mixing `BigInt` and `Number` in arithmetic throws a `TypeError`; convert explicitly.",
        "- `Symbol` cannot be coerced implicitly — `'' + Symbol()` throws, while `String(sym)` works.",
        "- Loose equality is not transitive, so chains of `==` comparisons are unsafe.",
        "- Default `Array.prototype.sort()` and object keys coerce everything to strings.",
        "",
        "## Production practices",
        "Default to `===` and convert explicitly with `Number()`, `String()` or `Boolean()` at the boundary where data enters — form input, JSON, query strings. Use `Number.isFinite` and `Object.is` for numeric edge cases, and let TypeScript or a runtime schema validator catch shape mismatches early. Never branch on truthiness for numeric configuration, because `0` and `''` are legitimate values that `||` would discard.",
        "",
        "## Interview soundbite",
        "\"Primitives are copied by value and objects by reference; coercion is a deterministic protocol — `ToPrimitive`, then `ToNumber` or `ToString` — which is why `'5' + 2` is `'52'` but `'5' - 2` is `3`.\"",
      ].join("\n"),
      code: `// 1) Primitives copy by value; objects copy the reference.
let a = 10;
let b = a;
b += 1;
console.log(a, b); // 10 11

const user = { name: "Ada" };
const alias = user;
alias.name = "Grace";
console.log(user.name); // "Grace" - same heap object

// 2) Autoboxing lets primitives answer property lookups.
console.log("algoguru".toUpperCase()); // "ALGOGURU"
console.log(typeof null, typeof undefined, typeof 10n); // object undefined bigint

// 3) The + operator prefers concatenation when a string appears.
console.log("5" + 2); // "52"
console.log("5" - 2); // 3
console.log([] + {}); // "[object Object]"
console.log([] == false); // true

// 4) ToPrimitive: Symbol.toPrimitive, then valueOf, then toString.
const price = {
  amount: 100,
  valueOf() { return this.amount; },
  toString() { return "$" + this.amount; },
};
console.log(price + 1); // 101  (default hint -> valueOf)
console.log(String(price)); // "$100" (string hint -> toString)

const hinted = {
  [Symbol.toPrimitive](hint) {
    return hint === "number" ? 42 : "forty-two";
  },
};
console.log(hinted * 2); // 84
console.log("value: " + hinted); // "value: forty-two"`,
      codeLanguage: "javascript",
      explanation:
        "Primitives copy by value while objects copy by reference, and coercion follows the fixed ToPrimitive, ToNumber and ToString protocol.",
      followUpQuestions: [
        "Why is `typeof null` equal to `'object'`?",
        "What is the difference between `Number('')` and `parseInt('')`?",
        "How does `Symbol.toPrimitive` change the outcome of `obj + 1`?",
        "Why does `[] == false` evaluate to `true`?",
      ],
    },
    {
      id: "js-var-let-const",
      question:
        "What are the differences between var, let, and const, and when should you use each?",
      answer: [
        "`var` is **function-scoped**, hoisted and initialized to `undefined`, and redeclarable. `let` and `const` are **block-scoped**, hoisted but left uninitialized in the temporal dead zone, and cannot be redeclared in the same scope. `const` prevents reassignment of the binding, not mutation of the value it points to.",
        "",
        "## The scoping model",
        "A `var` declaration belongs to the nearest function body, or to the global scope if there is none; braces around `if`, `for` or `try` are invisible to it. A `let` or `const` declaration belongs to the nearest enclosing block, including a bare `{ }`, a loop body, or a `catch` clause. At the top level of a classic script, `var` creates a property on `window`, while `let` and `const` create bindings in the script scope that are not properties of the global object. In a `for` loop, `let` creates a **fresh binding per iteration**, which is why closures capture different values; `var` shares one binding for the whole loop.",
        "",
        "## Hoisting and the temporal dead zone",
        "All three are hoisted, meaning the engine registers them when it enters the scope, before any statement runs. `var` is initialized to `undefined` at that moment, so reading it early gives `undefined`. `let` and `const` are registered but remain uninitialized until their declaration is evaluated; that interval is the **temporal dead zone**, and any read or write throws a `ReferenceError`. The TDZ ends at initialization, not at the end of the block, so `let x = x;` also throws because the right-hand `x` is read before `x` is initialized.",
        "",
        "## Example walkthrough",
        "The classic loop test makes the difference visible. With `for (var i = 0; i < 3; i++) { setTimeout(() => console.log(i)); }` all three callbacks print `3`, because they share one binding that has finished changing. Replacing `var` with `let` prints `0`, `1`, `2`, because each iteration gets its own binding. A block test shows the same rule: `{ let hidden = 1; } console.log(hidden)` throws, while a `var` declared in the same block leaks to the enclosing function. Finally, `const config = { retries: 3 }; config.retries = 5;` is legal — the binding still points at the same object — but `config = {}` throws.",
        "",
        "## Comparison table",
        "| Feature | `var` | `let` | `const` |",
        "| --- | --- | --- | --- |",
        "| Scope | function / global | block | block |",
        "| Hoisted value | `undefined` | TDZ | TDZ |",
        "| Redeclare in scope | allowed | SyntaxError | SyntaxError |",
        "| Reassign | allowed | allowed | TypeError |",
        "| Global object property | yes (scripts) | no | no |",
        "| Per-iteration loop binding | no | yes | yes |",
        "",
        "## Common pitfalls",
        "- `const` does not freeze an object; nested properties remain mutable unless you freeze them.",
        "- Using `var` inside loops with callbacks creates shared-state bugs that are hard to spot.",
        "- A `switch` case that declares `let` without braces shares one block with sibling cases.",
        "- Shadowing an outer `let` with an inner one creates a TDZ for the whole inner block, not just after the declaration.",
        "- Redeclaring a `var` silently succeeds, which can hide copy-paste mistakes.",
        "",
        "## Production practices",
        "Use `const` by default, switch to `let` only when the binding genuinely changes, and avoid `var` in new code. Declare variables close to first use so the TDZ window stays tiny, wrap `switch` cases in braces, and enable ESLint rules such as `no-var` and `prefer-const`. Prefer one declaration per statement to keep diffs readable and scopes obvious.",
        "",
        "## Interview soundbite",
        "\"`var` is function-scoped and pre-initialized to `undefined`; `let` and `const` are block-scoped and sit in the TDZ until their declaration runs — and `const` locks the binding, not the value.\"",
      ].join("\n"),
      code: `// var shares one binding across the whole loop.
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log("var:", i)); // 3, 3, 3
}

// let creates a new binding for every iteration.
for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log("let:", j)); // 0, 1, 2
}

// Block scope: var escapes the block, let does not.
{
  var leaks = "function scoped";
  let stays = "block scoped";
}
console.log(leaks); // "function scoped"
try {
  console.log(stays);
} catch (error) {
  console.log(error.name); // ReferenceError
}

// const locks the binding, not the object.
const config = { retries: 3 };
config.retries = 5; // allowed: mutating the object
console.log(config.retries); // 5

try {
  config = {}; // TypeError: Assignment to constant variable
} catch (error) {
  console.log(error.name);
}

// TDZ: the binding exists but is uninitialized until this line.
try {
  console.log(hoistedLet);
  let hoistedLet = 1;
} catch (error) {
  console.log(error.name); // ReferenceError
}`,
      codeLanguage: "javascript",
      explanation:
        "var is function-scoped and pre-initialized, while let and const are block-scoped with a temporal dead zone, and const only protects the binding.",
      followUpQuestions: [
        "Why does a `let` loop give each callback its own value?",
        "Can you mutate an object declared with `const`?",
        "What happens if you read a `let` variable before its declaration?",
        "Does `var` at the top level of a module create a global property?",
      ],
    },
    {
      id: "js-equality",
      question:
        "What is the difference between ==, ===, and Object.is in JavaScript?",
      answer: [
        "`===` is strict equality: it requires the same type and compares values without coercion. `==` is loose equality: it runs the abstract equality algorithm, which coerces operands until their types match. `Object.is` is the SameValue relation — almost identical to `===`, except that `NaN` equals itself and `+0` is considered different from `-0`.",
        "",
        "## What each operator actually guarantees",
        "Strict equality first checks the type, then compares. It returns `false` for different types, `false` for `NaN` against anything, and `true` for `+0 === -0`. Loose equality has a special case for `null == undefined`, then converts booleans and strings to numbers, and converts objects to primitives with `ToPrimitive`. `Object.is` implements SameValue and is used internally by the language, for example when defining property values or when React compares state to decide whether to re-render. A fourth relation, SameValueZero, backs `Array.prototype.includes`, `Map` and `Set`: it treats `NaN` as equal to itself and `+0` as equal to `-0`.",
        "",
        "## Comparison table",
        "| Comparison | `==` | `===` | `Object.is` |",
        "| --- | --- | --- | --- |",
        "| `NaN` vs `NaN` | false | false | true |",
        "| `0` vs `-0` | true | true | false |",
        "| `'1'` vs `1` | true | false | false |",
        "| `null` vs `undefined` | true | false | false |",
        "| `[]` vs `false` | true | false | false |",
        "| `{}` vs `{}` | false | false | false |",
        "",
        "## Example walkthrough",
        "`null == 0` is `false` because the `null`/`undefined` special case only matches each other, yet `null >= 0` is `true` because relational operators convert `null` to `0`. `[] == ![]` is `true`: `![]` is `false`, the array becomes `''` then `0`, and `false` becomes `0`. `'0' == false` is `true`, and `'' == 0` is also `true`, but `'' == '0'` is `false` — loose equality is not transitive. Boxed primitives break strict equality: `new Number(1) === 1` is `false`. And two object literals are never equal because `===` compares references, not contents.",
        "",
        "## Common pitfalls",
        "- Assuming `==` only compares values; it can trigger arbitrary `valueOf` and `toString` calls.",
        "- Using `===` to compare objects and expecting structural equality.",
        "- Writing `x === NaN`, which is always false; use `Number.isNaN(x)`.",
        "- Forgetting that `document.all` is a historical host object that loosely equals `null`.",
        "- Relying on coercion in sort comparators or arithmetic and getting strings.",
        "- Mixing `Object.is` and `===` in state libraries without knowing the `-0` difference.",
        "",
        "## Production practices",
        "Default to `===` and enable ESLint's `eqeqeq` rule, with a deliberate exception for `value == null`, which concisely matches both `null` and `undefined`. Use `Number.isNaN` for numeric checks and `Object.is` when the distinction between `+0` and `-0` or the self-equality of `NaN` matters. Compare entity ids rather than object references, and use a deep-equality helper only at explicit boundaries where structural comparison is the requirement.",
        "",
        "## Interview soundbite",
        "\"`===` compares type and value, `==` coerces first, and `Object.is` is SameValue — the only one where `NaN` equals itself and `0` differs from `-0`.\"",
      ].join("\n"),
      code: `// Strict equality: no coercion, references compared for objects.
console.log(1 === 1); // true
console.log("1" === 1); // false
console.log({} === {}); // false
console.log(NaN === NaN); // false
console.log(0 === -0); // true

// Loose equality: the abstract equality algorithm coerces.
console.log("1" == 1); // true
console.log(null == undefined); // true
console.log(null == 0); // false
console.log([] == false); // true
console.log("" == 0); // true
console.log("" == "0"); // false - not transitive

// Object.is: SameValue semantics.
console.log(Object.is(NaN, NaN)); // true
console.log(Object.is(0, -0)); // false
console.log(Object.is("1", 1)); // false

// SameValueZero powers includes, Map and Set.
console.log([NaN].includes(NaN)); // true
console.log(new Set([0, -0]).size); // 1

// Relational operators coerce null, unlike ==.
console.log(null >= 0); // true
console.log(null > 0); // false

// The idiomatic nullish guard uses == on purpose.
function greet(name) {
  if (name == null) return "Hello, guest";
  return "Hello, " + name;
}
console.log(greet(undefined)); // "Hello, guest"
console.log(greet("")); // "Hello, "`,
      codeLanguage: "javascript",
      explanation:
        "Use strict equality by default, reserve loose equality for the nullish guard, and reach for Object.is when NaN or signed zero matters.",
      followUpQuestions: [
        "Why is loose equality not transitive?",
        "When is `x == null` a better check than `x === null || x === undefined`?",
        "Why does `Object.is(NaN, NaN)` return true while `NaN === NaN` is false?",
        "What equality relation do Map and Set use for keys?",
      ],
    },
    {
      id: "js-null-undefined",
      question:
        "What is the difference between null and undefined, and when should you use each?",
      answer: [
        "`undefined` means a value was never provided — it is the engine's default for uninitialized variables, missing properties, missing arguments and functions without a `return`. `null` is an intentional empty value that code assigns to say \"nothing here on purpose\". Both are falsy primitives, `undefined == null` is `true`, but `undefined === null` is `false`, and both are treated as nullish by `??` and optional chaining.",
        "",
        "## Semantics and where they come from",
        "`undefined` appears automatically: `let x;` is `undefined`, `obj.missing` is `undefined`, a parameter without an argument is `undefined`, and `Array(3)[0]` is a hole that reads as `undefined`. `null` never appears by accident unless an API returns it — you write it yourself to mark an intentional absence, such as `user.deletedAt = null`. `typeof undefined` is `'undefined'`, while `typeof null` is `'object'`, a bug from the first implementation that was preserved for backward compatibility. `undefined` is a property of the global object in older environments and can be shadowed by a local binding, so modern code uses `void 0` or simply compares against `undefined` in module scope.",
        "",
        "## Defaults, nullish checks and JSON",
        "Default parameters trigger only when the argument is `undefined`; passing `null` disables the default. The nullish coalescing operator `??` falls back only for `null` and `undefined`, while `||` also falls back for `0`, `''`, `false` and `NaN` — a common source of bugs with numeric configuration. Optional chaining `obj?.a?.b` short-circuits on either nullish value and yields `undefined`. JSON behaves asymmetrically: `JSON.stringify({ a: undefined, b: null })` produces `{\"b\":null}`, and array holes become `null`.",
        "",
        "## Comparison table",
        "| Aspect | `undefined` | `null` |",
        "| --- | --- | --- |",
        "| Meaning | not provided / default | intentional absence |",
        "| `typeof` | `'undefined'` | `'object'` |",
        "| `== null` | true | true |",
        "| Default parameter | triggers | does not trigger |",
        "| `JSON.stringify` | omitted or `null` in arrays | kept as `null` |",
        "| `Number(...)` | `NaN` | `0` |",
        "| Typical use | unset, optional, no return | explicit empty value |",
        "",
        "## Example walkthrough",
        "`function retry(times = 3) {}` uses the default for `retry(undefined)` but not for `retry(null)`, which sets `times` to `null` and breaks arithmetic later. `const port = config.port ?? 8080` keeps `0`, while `config.port || 8080` would replace a valid `0`. `obj?.method?.()` avoids a `TypeError` when the method is missing. `Map.prototype.get` returns `undefined` for a missing key, so `map.get(k) ?? fallback` is the correct read. Note that `??` cannot be mixed with `||` or `&&` without parentheses; the grammar requires them.",
        "",
        "## Common pitfalls",
        "- Treating `null` and `undefined` interchangeably in defaults, then passing `null` and skipping the default.",
        "- Using `||` for defaults and losing `0`, `''` and `false`.",
        "- Checking `if (value)` when `0` or an empty string is meaningful.",
        "- Assuming optional chaining validates data; it only guards nullish access.",
        "- Round-tripping through JSON and losing `undefined` properties or converting dates to strings.",
        "- Performing arithmetic on nullish values: `null + 1` is `1`, `undefined + 1` is `NaN`.",
        "",
        "## Production practices",
        "Adopt a convention: `undefined` for \"not supplied\", `null` for \"explicitly empty\", and normalize at boundaries such as API responses. Use `??` for defaults and optional chaining for genuinely optional paths, but avoid `?.` on values that must exist. Enable TypeScript's `strictNullChecks` so the compiler forces you to handle both. When serializing, strip `undefined` deliberately and document that `null` means cleared.",
        "",
        "## Interview soundbite",
        "\"`undefined` is the engine saying a value was never provided; `null` is code saying there is deliberately no value — they are loosely equal, but only one of them triggers a default parameter.\"",
      ].join("\n"),
      code: `// undefined is the engine default; null is an explicit choice.
let unset;
const record = { deletedAt: null };
console.log(unset, record.deletedAt); // undefined null
console.log(typeof unset, typeof null); // "undefined" "object"

// Default parameters react to undefined, not to null.
function retry(times = 3) {
  return times;
}
console.log(retry(undefined)); // 3
console.log(retry(null)); // null

// ?? only falls back for nullish values; || also drops 0 and "".
const config = { port: 0, host: "" };
console.log(config.port ?? 8080); // 0
console.log(config.port || 8080); // 8080 (bug)
console.log(config.host ?? "localhost"); // ""

// Optional chaining short-circuits on both nullish values.
const user = { profile: null };
console.log(user.profile?.name); // undefined
console.log(user.account?.name); // undefined

// JSON treats the two differently.
const payload = { a: undefined, b: null, c: [undefined] };
console.log(JSON.stringify(payload)); // {"b":null,"c":[null]}

// Map.get returns undefined, so ?? is the right fallback.
const cache = new Map([["a", 0]]);
console.log(cache.get("a") ?? 99); // 0
console.log(cache.get("b") ?? 99); // 99

// Arithmetic coercion differs sharply.
console.log(null + 1); // 1
console.log(undefined + 1); // NaN`,
      codeLanguage: "javascript",
      explanation:
        "undefined signals an unprovided value from the engine, null signals a deliberate empty value, and only undefined triggers default parameters.",
      followUpQuestions: [
        "Why does `typeof null` return `'object'`?",
        "When would you choose `null` over `undefined` in a data model?",
        "What is the difference between `??` and `||`?",
        "Why does `JSON.stringify` omit properties whose value is `undefined`?",
      ],
    },
    {
      id: "js-hoisting-tdz",
      question:
        "What is hoisting, and what is the temporal dead zone (TDZ)?",
      answer: [
        "Hoisting is the engine registering declarations when it enters a scope, before executing any statement. Function declarations are fully initialized, `var` is initialized to `undefined`, while `let`, `const` and `class` are hoisted but left uninitialized in the **temporal dead zone**. Accessing a TDZ binding before its declaration throws a `ReferenceError`; there is no silent `undefined`.",
        "",
        "## Two-phase execution",
        "Every scope runs in two phases. During the **creation phase** the engine scans the code, creates bindings for every declaration, instantiates function objects, resolves the outer scope reference and determines `this`. During the **execution phase** it evaluates statements top to bottom, performs assignments and calls functions. Nothing physically moves — \"hoisting\" is a metaphor for the fact that registration happens earlier than evaluation. That is why `sayHi()` works before its function declaration but a `const sayHi = () => {}` is in the TDZ until the assignment runs.",
        "",
        "## The TDZ timeline",
        "Picture a block: entering the block creates the binding in an uninitialized state. The binding stays there — visible to the scope but unusable — until its declaration statement is evaluated, at which point it is initialized with the value. From then on reads and writes work normally. The zone is temporal, not textual: a function declared before the `let` but called after initialization can read it fine, while a call before initialization throws. `typeof` is not a safe probe either; `typeof x` throws in the TDZ, unlike `typeof undeclaredVariable`, which returns `'undefined'`.",
        "",
        "## Example walkthrough",
        "`console.log(total); var total = 10;` prints `undefined` because `total` was initialized to `undefined` during creation. `console.log(count); let count = 10;` throws `ReferenceError: Cannot access 'count' before initialization`. A shadowing block is the subtle case: `let x = 1; { console.log(x); let x = 2; }` throws, because the inner `let x` creates a new binding for the entire block and the `console.log` runs inside its TDZ. Function expressions inherit the behaviour of their binding: `fn(); var fn = function () {}` throws `TypeError: fn is not a function`, while `fn(); function fn() {}` succeeds.",
        "",
        "## Comparison table",
        "| Declaration | Hoisted | Initialized at creation | Read before declaration |",
        "| --- | --- | --- | --- |",
        "| `function f() {}` | yes | function object | works |",
        "| `var x` | yes | `undefined` | `undefined` |",
        "| `let x` | yes | no (TDZ) | `ReferenceError` |",
        "| `const x` | yes | no (TDZ) | `ReferenceError` |",
        "| `class C {}` | yes | no (TDZ) | `ReferenceError` |",
        "",
        "## Common pitfalls",
        "- Assuming `typeof` is always safe; it throws for TDZ bindings.",
        "- Calling a function expression before its assignment and expecting hoisting.",
        "- Declaring a `let` inside a `switch` case and hitting the TDZ in a sibling case.",
        "- Relying on block-level function declarations, whose semantics differ between strict and sloppy code.",
        "- Circular module imports that touch a `const` before the exporting module finishes evaluating.",
        "",
        "## Production practices",
        "Declare variables before use even though the engine tolerates some orderings, keep functions at the top of a module or use `const` arrow functions, and avoid conditional function declarations. Enable `no-use-before-define` in ESLint, prefer `const` and `let` over `var`, and keep module initialization free of side effects that read bindings from an import cycle.",
        "",
        "## Interview soundbite",
        "\"Hoisting is registration, not relocation: functions are ready, `var` starts as `undefined`, and `let`/`const`/`class` exist but throw until their declaration runs — that gap is the TDZ.\"",
      ].join("\n"),
      code: `// Function declarations are callable before their definition.
console.log(add(2, 3)); // 5
function add(a, b) {
  return a + b;
}

// var is hoisted and initialized to undefined.
console.log(total); // undefined
var total = 10;
console.log(total); // 10

// let and const are hoisted but uninitialized: the TDZ.
try {
  console.log(count);
} catch (error) {
  console.log(error.name); // ReferenceError
}
let count = 10;

// typeof is not safe inside the TDZ.
try {
  console.log(typeof missing);
} catch (error) {
  console.log(error.message); // Cannot access before initialization
}
let missing = "now set";

// Function expressions follow their binding, not the function keyword.
try {
  greet();
} catch (error) {
  console.log(error.name); // TypeError
}
var greet = function () {
  return "hi";
};

// Shadowing creates a TDZ for the whole inner block.
let outer = 1;
{
  try {
    console.log(outer);
  } catch (error) {
    console.log(error.name); // ReferenceError
  }
  let outer = 2;
  console.log(outer); // 2
}

// Classes behave like let.
try {
  new Widget();
} catch (error) {
  console.log(error.name); // ReferenceError
}
class Widget {}`,
      codeLanguage: "javascript",
      explanation:
        "Hoisting registers declarations early, but only function declarations and var are initialized; let, const and class stay in the TDZ until evaluated.",
      followUpQuestions: [
        "Why does `typeof` throw for a `let` variable in the TDZ?",
        "What is the difference between a function declaration and a function expression at hoist time?",
        "How can a shadowed variable create a TDZ in a nested block?",
        "Do class declarations hoist?",
      ],
    },
    {
      id: "js-strict-mode",
      question:
        "What does 'use strict' do, and why does strict mode matter in modern JavaScript?",
      answer: [
        "Strict mode opts a script or function into a stricter dialect of JavaScript: silent failures become thrown errors, `this` is `undefined` in plain function calls, implicit globals are forbidden, and unsafe features such as `with` and octal literals are removed. ES modules and class bodies are strict by default, so modern code usually gets these guarantees without writing the directive. The directive is a string literal `'use strict'` placed at the top of a script or function body.",
        "",
        "## What actually changes",
        "Assigning to an undeclared identifier throws a `ReferenceError` instead of creating a global. Writing to a non-writable property, a getter-only property or a frozen object throws a `TypeError` instead of failing silently. Deleting a variable, a function or an unqualified identifier is a `SyntaxError`, as are duplicate parameter names, `with` statements, octal literals like `010`, and binding names `eval` or `arguments`. Plain function calls get `this === undefined` rather than the global object. The `arguments` object is no longer linked to named parameters, and `eval` gets its own scope instead of injecting bindings into the caller.",
        "",
        "## Example walkthrough",
        "In sloppy mode, `function f() { accidental = 1; } f();` creates `window.accidental`. In strict mode the same line throws `ReferenceError: accidental is not defined`, which surfaces the typo immediately. A detached method shows the `this` difference: `const log = obj.log; log();` gives `undefined` in strict mode and the global object in sloppy mode, so property access fails loudly rather than reading unrelated globals. Assigning to `Object.freeze({ x: 1 }).x` throws in strict mode and is ignored otherwise. Duplicate parameters like `function f(a, a) {}` become a syntax error.",
        "",
        "## Comparison table",
        "| Behaviour | Sloppy mode | Strict mode |",
        "| --- | --- | --- |",
        "| Undeclared assignment | creates a global | `ReferenceError` |",
        "| Write to read-only property | silently ignored | `TypeError` |",
        "| Plain-call `this` | global object | `undefined` |",
        "| Duplicate parameters | allowed | `SyntaxError` |",
        "| `with`, octal literals | allowed | `SyntaxError` |",
        "| `arguments` linked to params | yes | no |",
        "| `eval` introduces bindings | yes | no, own scope |",
        "",
        "## Common pitfalls",
        "- Passing a method as a callback and losing `this`, then wondering why strict mode throws.",
        "- Assuming `'use strict'` applies to the whole bundle; it only applies to its own script or function.",
        "- Concatenating a strict script with a sloppy one and expecting the whole result to be strict.",
        "- Believing strict mode changes runtime performance dramatically; the main benefit is correctness.",
        "- Forgetting that classes and modules are already strict, so the directive adds nothing there.",
        "",
        "## Production practices",
        "Write ES modules and rely on their implicit strictness rather than sprinkling directives. Avoid `arguments` in favour of rest parameters, avoid `eval`, and let ESLint's `strict` rule and a linter such as TypeScript catch accidental globals. Test code in strict mode so silent failures do not hide until production, and prefer `const`/`let` so block scoping prevents the class of bugs strict mode only partially catches.",
        "",
        "## Interview soundbite",
        "\"Strict mode converts silent mistakes into loud errors, makes plain-call `this` undefined, and bans unsafe syntax — and modules and classes already opt in for you.\"",
      ].join("\n"),
      code: `"use strict";

// 1) Accidental globals become errors.
function sloppy() {
  // In sloppy mode this would create a global.
  // accidental = 1;
}
try {
  accidental = 1;
} catch (error) {
  console.log(error.name); // ReferenceError
}

// 2) Plain calls get undefined instead of the global object.
function whoAmI() {
  return this;
}
console.log(whoAmI()); // undefined

const counter = {
  value: 0,
  increment() {
    this.value += 1;
    return this.value;
  },
};
const detached = counter.increment;
try {
  detached();
} catch (error) {
  console.log(error.name); // TypeError: Cannot read properties of undefined
}

// 3) Writes to read-only properties throw.
const frozen = Object.freeze({ x: 1 });
try {
  frozen.x = 2;
} catch (error) {
  console.log(error.name); // TypeError
}

// 4) Unsafe syntax is rejected at parse time.
try {
  new Function("with (Math) { return PI; }");
} catch (error) {
  console.log(error.name); // SyntaxError
}

// 5) arguments is not linked to parameters.
function demo(a) {
  a = 99;
  return arguments[0];
}
console.log(demo(1)); // 1, not 99`,
      codeLanguage: "javascript",
      explanation:
        "Strict mode turns silent failures into errors, fixes plain-call this to undefined, and removes unsafe syntax; modules and classes enable it automatically.",
      followUpQuestions: [
        "Why is `this` undefined in a strict-mode plain function call?",
        "Are ES modules strict by default?",
        "What happens when you assign to a frozen property in sloppy versus strict mode?",
        "Does strict mode change how `arguments` behaves?",
      ],
    },
  ],
};

export const jsFundamentalsMeta: Record<string, FrontendQuestionMeta> = {
  "js-types-coercion": {
    slug: "js-types-and-coercion",
    difficulty: "medium",
    priority: "very-high",
    tags: ["types", "coercion", "primitives", "equality"],
    relatedQuestionIds: ["js-equality", "js-null-undefined", "js-var-let-const"],
    estimatedReadMinutes: 6,
    frontendVersions: ["ES2023"],
  },
  "js-var-let-const": {
    slug: "js-var-let-const-differences",
    difficulty: "easy",
    priority: "very-high",
    tags: ["variables", "scope", "hoisting", "tdz"],
    relatedQuestionIds: ["js-hoisting-tdz", "js-lexical-scope", "js-closures"],
    estimatedReadMinutes: 5,
    frontendVersions: ["ES2023"],
  },
  "js-equality": {
    slug: "js-equality-operators",
    difficulty: "easy",
    priority: "very-high",
    tags: ["equality", "coercion", "operators"],
    relatedQuestionIds: ["js-types-coercion", "js-null-undefined", "js-object-copy"],
    estimatedReadMinutes: 5,
    frontendVersions: ["ES2023"],
  },
  "js-null-undefined": {
    slug: "js-null-vs-undefined",
    difficulty: "easy",
    priority: "high",
    tags: ["null", "undefined", "nullish", "types"],
    relatedQuestionIds: ["js-equality", "js-types-coercion", "js-strict-mode"],
    estimatedReadMinutes: 4,
    frontendVersions: ["ES2023"],
  },
  "js-hoisting-tdz": {
    slug: "js-hoisting-and-temporal-dead-zone",
    difficulty: "medium",
    priority: "very-high",
    tags: ["hoisting", "tdz", "scope", "execution"],
    relatedQuestionIds: ["js-var-let-const", "js-execution-context", "js-lexical-scope"],
    estimatedReadMinutes: 6,
    frontendVersions: ["ES2023"],
  },
  "js-strict-mode": {
    slug: "js-strict-mode",
    difficulty: "medium",
    priority: "medium",
    tags: ["strict-mode", "semantics", "this", "modules"],
    relatedQuestionIds: ["js-this-binding", "js-var-let-const", "js-class-vs-function"],
    estimatedReadMinutes: 5,
    frontendVersions: ["ES2023"],
  },
};

export const jsFundamentalsVisualizations: Record<string, Diagram> = {
  "js-types-coercion": {
    type: "table-visual",
    title: "Primitives vs objects and the coercion protocol",
    data: [
      {
        label: "Primitive — copied by value",
        color: "info",
        children: [
          { label: "string, number, boolean" },
          { label: "null, undefined, symbol, bigint" },
          { label: "immutable, no shared state" },
        ],
      },
      {
        label: "Object — copied by reference",
        color: "primary",
        children: [
          { label: "arrays, functions, dates" },
          { label: "assignment shares the heap object" },
          { label: "mutation visible through every alias" },
        ],
      },
      {
        label: "ToPrimitive — choose a hint",
        color: "accent",
        children: [
          { label: "Symbol.toPrimitive first" },
          { label: "then valueOf()" },
          { label: "then toString()" },
        ],
      },
      {
        label: "ToNumber — arithmetic coercion",
        color: "warning",
        children: [
          { label: "'' becomes 0" },
          { label: "'12px' becomes NaN" },
          { label: "null becomes 0, undefined NaN" },
        ],
      },
      {
        label: "ToBoolean — only eight falsy values",
        color: "success",
        children: [
          { label: "false, 0, -0, 0n" },
          { label: "'' and NaN" },
          { label: "null and undefined" },
        ],
      },
    ],
  },
  "js-var-let-const": {
    type: "table-visual",
    title: "var vs let vs const at a glance",
    data: [
      {
        label: "var — function scoped",
        color: "warning",
        children: [
          { label: "hoisted, initialized to undefined" },
          { label: "redeclarable and reassignable" },
          { label: "leaks out of blocks and loops" },
        ],
      },
      {
        label: "let — block scoped",
        color: "info",
        children: [
          { label: "hoisted but in the TDZ" },
          { label: "reassignable, not redeclarable" },
          { label: "fresh binding per loop iteration" },
        ],
      },
      {
        label: "const — block scoped and locked",
        color: "success",
        children: [
          { label: "TDZ until initialized" },
          { label: "binding cannot be reassigned" },
          { label: "object contents still mutable" },
        ],
      },
    ],
  },
  "js-equality": {
    type: "table-visual",
    title: "== vs === vs Object.is",
    data: [
      {
        label: "== — loose equality",
        color: "warning",
        children: [
          { label: "coerces operands to a common type" },
          { label: "null == undefined is true" },
          { label: "'1' == 1 is true" },
        ],
      },
      {
        label: "=== — strict equality",
        color: "primary",
        children: [
          { label: "type must match, no coercion" },
          { label: "NaN === NaN is false" },
          { label: "0 === -0 is true" },
        ],
      },
      {
        label: "Object.is — SameValue",
        color: "success",
        children: [
          { label: "NaN equals itself" },
          { label: "0 and -0 are different" },
          { label: "used by React state checks" },
        ],
      },
    ],
  },
  "js-null-undefined": {
    type: "flow",
    title: "How undefined and null reach a value",
    direction: "horizontal",
    data: [
      { label: "Declared\nwithout initializer", color: "info" },
      { label: "undefined\nengine default", color: "primary" },
      { label: "Intentional empty\nassign null", color: "accent" },
      { label: "Nullish check\nvalue ?? fallback", color: "warning" },
      { label: "Strict check\nvalue === undefined", color: "success" },
    ],
  },
  "js-hoisting-tdz": {
    type: "flow",
    title: "Lifecycle of a let binding inside a block",
    direction: "horizontal",
    data: [
      { label: "Block entered\nscope created", color: "info" },
      { label: "Binding registered\nuninitialized", color: "warning" },
      { label: "TDZ\nany access throws", color: "accent" },
      { label: "Declaration evaluated\nvalue assigned", color: "primary" },
      { label: "Initialized\nsafe to read", color: "success" },
    ],
  },
  "js-strict-mode": {
    type: "table-visual",
    title: "Sloppy mode vs strict mode behaviour",
    data: [
      {
        label: "Undeclared assignment",
        color: "warning",
        children: [
          { label: "sloppy: creates a global" },
          { label: "strict: ReferenceError" },
          { label: "catches typos immediately" },
        ],
      },
      {
        label: "Plain function call this",
        color: "info",
        children: [
          { label: "sloppy: global object" },
          { label: "strict: undefined" },
          { label: "detached methods fail loudly" },
        ],
      },
      {
        label: "Write to read-only property",
        color: "accent",
        children: [
          { label: "sloppy: silently ignored" },
          { label: "strict: TypeError" },
          { label: "frozen objects stay frozen" },
        ],
      },
      {
        label: "Unsafe syntax",
        color: "success",
        children: [
          { label: "with statement banned" },
          { label: "octal literals banned" },
          { label: "duplicate params banned" },
        ],
      },
    ],
  },
};
