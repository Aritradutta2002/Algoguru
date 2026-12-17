import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "../types";

/**
 * Objects, prototypes and classes: delegation, `this`, constructors and the
 * immutability questions that follow naturally from reference semantics.
 */
export const jsObjectsPrototypesTopic: InterviewTopic = {
  id: "js-objects-prototypes",
  title: "Objects, Prototypes & Classes",
  icon: "🧬",
  questions: [
    {
      id: "js-prototype-chain",
      question:
        "Explain the prototype chain and how prototypal inheritance works.",
      answer: [
        "Every object has an internal `[[Prototype]]` link to another object or `null`, and property access walks that chain until it finds the property or runs out — that delegation is JavaScript's inheritance. A constructor's `prototype` property becomes the `[[Prototype]]` of objects created with `new`, and `class` is cleaner syntax over the same mechanism. Nothing is copied: instances delegate shared behaviour to a prototype object.",
        "",
        "## Mental model: delegation, not copying",
        "An object owns some properties and inherits the rest through its prototype link. Reading `obj.greet` first checks own properties, then the prototype, then that object's prototype, and so on until `null`. Writing `obj.greet = fn` always creates or updates an **own** property, which then shadows anything inherited. `Object.getPrototypeOf(obj)` is the standard read; `obj.__proto__` is a legacy accessor that should not appear in new code. `Object.create(proto)` builds an object with an explicit prototype, and `Object.create(null)` builds one with no chain at all.",
        "",
        "## The three related things",
        "| Expression | What it is |",
        "| --- | --- |",
        "| `Person.prototype` | an object placed on the prototype link of instances |",
        "| `person.__proto__` | legacy accessor for that same object |",
        "| `person.constructor` | inherited from `Person.prototype.constructor` |",
        "| `Object.getPrototypeOf(person)` | the reliable modern reader |",
        "",
        "## Example walkthrough",
        "`function Person(name) { this.name = name; } Person.prototype.greet = function () { return 'Hi ' + this.name; };` creates instances whose chain is `person → Person.prototype → Object.prototype → null`. `new Person('Ada')` creates the own `name` property and links the prototype, so `greet` is found by delegation. Adding `person.greet = () => 'yo'` shadows the inherited method for that instance only. The `class Person { greet() {} }` form produces the same chain, but `greet` is non-enumerable and the body is strict. `person instanceof Person` simply asks whether `Person.prototype` appears anywhere in that chain.",
        "",
        "## Common pitfalls",
        "- Mutating built-in prototypes (`Array.prototype.last = ...`), which can break libraries and future language additions.",
        "- Reassigning `Constructor.prototype` after instances exist, which orphans those instances from the new prototype.",
        "- Using `for...in` and forgetting that it walks inherited enumerable properties; pair it with `Object.hasOwn`.",
        "- Calling `obj.hasOwnProperty(...)` on an object created with `Object.create(null)`, which has no such method.",
        "- Assuming `Object.keys` includes inherited properties; it only returns own enumerable keys.",
        "- Building very deep chains, where lookup cost and debugging confusion both grow.",
        "",
        "## Production practices",
        "Prefer `class` for public APIs and `Object.create` for pure delegation or dictionaries. Use `Object.hasOwn(obj, key)` instead of the `hasOwnProperty` dance, keep inheritance shallow, and compose behaviour with functions or mixins rather than five-level hierarchies. Avoid extending built-ins, and use `instanceof` cautiously across iframes, workers or duplicated bundles where each realm has its own prototypes.",
        "",
        "## Interview soundbite",
        "\"JavaScript inheritance is delegation: an object holds a link to a prototype, lookup walks that link to `null`, and `class` is just a cleaner way to wire the same chain.\"",
      ].join("\n"),
      code: `// Constructor function: shared methods live on the prototype.
function Person(name) {
  this.name = name; // own property per instance
}
Person.prototype.greet = function () {
  return "Hi " + this.name;
};

const ada = new Person("Ada");
console.log(ada.greet()); // "Hi Ada"
console.log(Object.getPrototypeOf(ada) === Person.prototype); // true
console.log(ada.hasOwnProperty("name")); // true
console.log(ada.hasOwnProperty("greet")); // false, inherited

// The chain ends at Object.prototype, then null.
const chain = [];
let current = ada;
while (current) {
  chain.push(current.constructor?.name ?? "null prototype");
  current = Object.getPrototypeOf(current);
}
console.log(chain); // ["Person", "Object"]

// Own properties shadow inherited ones.
ada.greet = () => "yo";
console.log(ada.greet()); // "yo"
console.log(new Person("Lin").greet()); // "Hi Lin"

// Object.create gives explicit delegation with no constructor.
const animal = {
  speak() {
    return this.name + " makes a sound";
  },
};
const dog = Object.create(animal);
dog.name = "Rex";
console.log(dog.speak()); // "Rex makes a sound"
console.log(Object.getPrototypeOf(dog) === animal); // true

// A null-prototype object has no inherited methods at all.
const dictionary = Object.create(null);
dictionary.key = "value";
console.log(Object.getPrototypeOf(dictionary)); // null
console.log(typeof dictionary.hasOwnProperty); // "undefined"`,
      codeLanguage: "javascript",
      explanation:
        "Objects delegate property lookup through a prototype chain ending at null, and classes only formalise that same delegation.",
      followUpQuestions: [
        "What is the difference between `prototype`, `__proto__` and `constructor`?",
        "Why does `instanceof` walk the prototype chain?",
        "What happens when you reassign a constructor's `prototype` after creating instances?",
        "Why would you use `Object.create(null)`?",
      ],
    },
    {
      id: "js-this-binding",
      question:
        "How does `this` work in JavaScript? Explain the binding rules.",
      answer: [
        "`this` is determined by **how a function is called**, not where it is defined — except arrow functions, which capture `this` lexically from the surrounding scope. The rules in priority order are `new` binding, explicit `call`/`apply`/`bind`, implicit `obj.method()`, and default binding, which is `undefined` in strict or module code and the global object in sloppy scripts.",
        "",
        "## The five rules",
        "1. **new binding**: `new Fn()` creates a fresh object and binds `this` to it for the duration of the constructor.",
        "2. **Explicit binding**: `fn.call(obj, ...args)` and `fn.apply(obj, args)` set `this` directly; `fn.bind(obj)` returns a new function with `this` permanently fixed.",
        "3. **Implicit binding**: in `obj.method()`, `this` is `obj`, the value before the final dot.",
        "4. **Default binding**: a plain `fn()` call gets `undefined` in strict mode and the global object in sloppy mode.",
        "5. **Lexical binding**: arrow functions have no own `this`; they read it from the enclosing scope and ignore `call`, `apply` and `bind`.",
        "",
        "## Priority and edge cases",
        "Priority runs `new` → explicit → implicit → default. `new obj.method()` uses the new object, not `obj`. `fn.bind(a).bind(b)` stays bound to `a`, because the second bind only wraps the first. A method passed as a callback loses its receiver: `setTimeout(obj.method, 0)` calls it with the default binding, so `this` is not `obj`. Storing `const self = this` was the old workaround; arrow functions and bound methods are the modern ones. In modules and classes, `this` at the top level is `undefined`, not `window`.",
        "",
        "## Call forms and their `this`",
        "| Call form | `this` |",
        "| --- | --- |",
        "| `fn()` | `undefined` (strict/module) or global |",
        "| `obj.fn()` | `obj` |",
        "| `fn.call(x)` / `fn.apply(x)` | `x` |",
        "| `fn.bind(x)()` | `x`, permanently |",
        "| `new Fn()` | the new instance |",
        "| `(() => this)()` | enclosing scope's `this` |",
        "",
        "## Common pitfalls",
        "- Detaching a method (`const f = obj.method`) and expecting `this` to remain `obj`.",
        "- Using a regular function inside a method, which gets its own `this` instead of the method's.",
        "- Defining an arrow function as an object property and expecting the object as `this`.",
        "- Forgetting that class methods are not bound, so passing `this.handleClick` to a listener breaks.",
        "- Assuming `bind` mutates the original function; it returns a new one.",
        "",
        "## Production practices",
        "Use arrow functions for callbacks that should keep the enclosing `this`, and regular functions for object or class methods. Bind handlers once — in the constructor, as a class field arrow, or at the call site — instead of creating new bound functions on every render. Prefer explicit parameters over `this` in standalone utilities, and avoid the `const self = this` pattern in new code.",
        "",
        "## Interview soundbite",
        "\"`this` is a call-site value: `new` beats explicit binding, explicit beats implicit, implicit beats default — and arrows skip the whole system by inheriting `this` lexically.\"",
      ].join("\n"),
      code: `"use strict";

// 1) Default binding: plain call.
function showThis() {
  return this;
}
console.log(showThis()); // undefined in strict mode

// 2) Implicit binding: the receiver before the dot wins.
const user = {
  name: "Ada",
  greet() {
    return "Hi " + this.name;
  },
};
console.log(user.greet()); // "Hi Ada"

const detached = user.greet;
try {
  console.log(detached());
} catch (error) {
  console.log(error.name); // TypeError: this is undefined
}

// 3) Explicit binding.
const other = { name: "Grace" };
console.log(user.greet.call(other)); // "Hi Grace"
console.log(user.greet.apply(other)); // "Hi Grace"
const bound = user.greet.bind(other);
console.log(bound()); // "Hi Grace"
console.log(bound.call(user)); // still "Hi Grace" - bind wins

// 4) new binding creates a fresh instance.
function Person(name) {
  this.name = name;
}
const ada = new Person("Ada");
console.log(ada.name); // "Ada"

// 5) Arrow functions capture this lexically.
const timer = {
  seconds: 0,
  start() {
    setTimeout(() => {
      this.seconds += 1;
      console.log(this.seconds); // 1, arrow keeps timer as this
    }, 10);
  },
};
timer.start();

// An arrow as an object property does not receive the object.
const broken = {
  name: "broken",
  greet: () => (typeof this === "undefined" ? "no this" : this.name),
};
console.log(broken.greet()); // "no this" in a module or strict context`,
      codeLanguage: "javascript",
      explanation:
        "this is resolved at the call site by new, explicit, implicit and default rules, while arrow functions inherit it lexically.",
      followUpQuestions: [
        "What is the priority order among the `this` binding rules?",
        "Why does `bind` only work once?",
        "How do class field arrow functions solve the callback problem?",
        "What is `this` at the top level of an ES module?",
      ],
    },
    {
      id: "js-class-vs-function",
      question:
        "What is the difference between ES6 classes and constructor functions?",
      answer: [
        "ES6 classes are mostly syntactic sugar over constructor functions and prototypes, but with real semantic differences: class declarations live in the TDZ, must be invoked with `new`, run their bodies in strict mode, define non-enumerable methods, and support `extends`, `super`, private fields and static blocks. Constructor functions are ordinary functions that can be called with or without `new` and are hoisted like function declarations.",
        "",
        "## What the desugaring looks like",
        "`class Person { constructor(name) { this.name = name; } greet() {} static create() {} }` produces a constructor function `Person`, puts `greet` on `Person.prototype` as a **non-enumerable** property, and puts `create` on `Person` itself. `extends Base` wires two links: `Person.prototype.[[Prototype]] = Base.prototype` for instances, and `Person.[[Prototype]] = Base` so static methods are inherited too. `super(...)` calls the base constructor with the current `new.target`, and `super.method()` looks up the base prototype.",
        "",
        "## Differences that matter",
        "| Feature | Class | Constructor function |",
        "| --- | --- | --- |",
        "| Hoisting | TDZ, unusable before declaration | hoisted and callable |",
        "| Call without `new` | `TypeError` | runs, often polluting globals |",
        "| Strict mode | always | only with the directive |",
        "| Prototype methods | non-enumerable | enumerable |",
        "| `this` before `super` | `ReferenceError` | not applicable |",
        "| Private fields | `#name` supported | closure or WeakMap only |",
        "| Static blocks | supported | IIFE workaround |",
        "",
        "## Example walkthrough",
        "`function PersonFn(name) { this.name = name; } PersonFn.prototype.greet = ...` can be called as `PersonFn('Ada')`, which writes to the global object in sloppy mode. `class Person { constructor(name) { this.name = name; } }` called as `Person('Ada')` throws `TypeError: Class constructor Person cannot be invoked without 'new'`. A subclass must call `super()` before touching `this`; derived fields initialize immediately after `super()` returns, while base fields initialize before the base constructor body. `Object.keys(Person.prototype)` is `[]` for a class but `['greet']` for the function version, which matters for `for...in` and some serializers.",
        "",
        "## Common pitfalls",
        "- Passing a class method as a callback and losing `this`; class methods are not bound.",
        "- Treating a class expression like a hoisted declaration, then hitting the TDZ.",
        "- Forgetting `super()` in a derived constructor and throwing on the first `this` access.",
        "- Mutating `Person.prototype` after defining a class, which is legal but undermines the encapsulation classes provide.",
        "- Checking `instanceof` across iframes or duplicated bundles, where prototypes differ per realm.",
        "",
        "## Production practices",
        "Use classes for public APIs, framework components and anything that benefits from `extends`, private fields and static helpers. Prefer composition and factory functions when inheritance would be shallow or when you need callable factories without `new`. Bind methods with class field arrows when they are passed as callbacks, keep constructors free of side effects, and use `#private` fields instead of underscore conventions.",
        "",
        "## Interview soundbite",
        "\"Classes are prototype inheritance with guard rails: TDZ instead of hoisting, `new` required, strict by default, non-enumerable methods, plus `extends`, `super` and private fields.\"",
      ].join("\n"),
      code: `// Constructor function version.
function PersonFn(name) {
  this.name = name;
}
PersonFn.prototype.greet = function () {
  return "Hi " + this.name;
};

const fnInstance = new PersonFn("Ada");
console.log(fnInstance.greet()); // "Hi Ada"
console.log(Object.keys(PersonFn.prototype)); // ["greet"] - enumerable

// Class version: methods are non-enumerable and strict.
class Person {
  #id; // private field

  constructor(name, id) {
    this.name = name;
    this.#id = id;
  }

  greet() {
    return "Hi " + this.name;
  }

  getId() {
    return this.#id;
  }

  static create(name) {
    return new Person(name, crypto.randomUUID());
  }
}

const person = new Person("Grace", "p1");
console.log(person.greet()); // "Hi Grace"
console.log(Object.keys(Person.prototype)); // [] - non-enumerable
console.log(person.getId()); // "p1"

// Calling a class without new is a TypeError.
try {
  Person("nope");
} catch (error) {
  console.log(error.name); // TypeError
}

// extends wires the instance chain and the static chain.
class Employee extends Person {
  constructor(name, id, team) {
    super(name, id);
    this.team = team;
  }
  describe() {
    return this.greet() + " on " + this.team;
  }
}

const emp = new Employee("Lin", "p2", "platform");
console.log(emp.describe()); // "Hi Lin on platform"
console.log(emp instanceof Person); // true`,
      codeLanguage: "javascript",
      explanation:
        "Classes desugar to prototype inheritance but add TDZ, mandatory new, strict semantics, non-enumerable methods and first-class inheritance syntax.",
      followUpQuestions: [
        "What exactly does `extends` do to the prototype chain?",
        "Why must a derived constructor call `super()` before using `this`?",
        "Are class methods enumerable, and why does it matter?",
        "When would you choose a factory function over a class?",
      ],
    },
    {
      id: "js-new-keyword",
      question: "What happens when you use the `new` operator?",
      answer: [
        "`new` creates a fresh object, links its `[[Prototype]]` to the constructor's `prototype`, binds `this` to it, runs the constructor body, and returns that object — unless the constructor explicitly returns a different object, in which case that object wins. A returned primitive is ignored and the new instance is used instead.",
        "",
        "## The four steps",
        "1. **Create** a new empty object.",
        "2. **Link** its `[[Prototype]]` to `Constructor.prototype`.",
        "3. **Bind** `this` to the new object and execute the constructor body with the supplied arguments.",
        "4. **Return** the new object, unless the constructor returns a non-null object.",
        "The `new.target` meta-property is set to the constructor during the call, which lets a function detect whether it was invoked with `new`. `Reflect.construct(Fn, args, NewTarget)` exposes the same algorithm explicitly, which is useful for subclassing or proxying constructors.",
        "",
        "## Example walkthrough",
        "`function Person(name) { this.name = name; } Person.prototype.greet = ...; const ada = new Person('Ada');` produces an object with an own `name` and a prototype link to `Person.prototype`, so `ada.greet()` resolves by delegation. If the constructor returns `{ replaced: true }`, `new Person()` yields that object instead and the instance created in step one is discarded. If it returns `42` or `null`, the return is ignored because only objects override. Arrow functions and class methods have no `[[Construct]]` slot, so `new` on them throws `TypeError`.",
        "",
        "## Return values",
        "| Constructor returns | Result of `new` |",
        "| --- | --- |",
        "| nothing / `undefined` | the new instance |",
        "| a primitive (`42`, `'x'`, `null`) | the new instance |",
        "| an object or array | that returned object |",
        "| a function | that function |",
        "",
        "## Common pitfalls",
        "- Calling a constructor without `new` in sloppy mode, which writes properties onto the global object.",
        "- Accidentally returning an object from a constructor, silently replacing the instance.",
        "- Trying to `new` an arrow function or a built-in method such as `Math.max`.",
        "- Reassigning `Constructor.prototype` after instances exist, so old instances keep the old chain.",
        "- Confusing `new Array(3)` (three empty slots) with `Array.of(3)` (one element).",
        "- Forgetting that `new` binds tighter than most operators, so `new Foo().bar` parses as `(new Foo()).bar`.",
        "",
        "## Production practices",
        "Prefer `class` syntax for constructors, and use factory functions when callers should not need `new`. Guard optional constructors with `if (!new.target) return new Fn(...)` or throw a clear error. Keep constructors free of surprising returns, initialize all fields there or in class fields, and use `Reflect.construct` rather than hand-rolled prototype surgery when you need custom construction.",
        "",
        "## Interview soundbite",
        "\"`new` creates an object, links it to the constructor's prototype, runs the body with `this` bound to it, and returns it unless the constructor returns another object.\"",
      ].join("\n"),
      code: `// Manual simulation of what the new operator does.
function construct(Constructor, ...args) {
  const obj = Object.create(Constructor.prototype); // 1 + 2
  const result = Constructor.apply(obj, args);      // 3
  return result !== null && typeof result === "object" ? result : obj; // 4
}

function Person(name) {
  this.name = name;
}
Person.prototype.greet = function () {
  return "Hi " + this.name;
};

const ada = construct(Person, "Ada");
console.log(ada.name, ada.greet()); // "Ada Hi Ada"
console.log(Object.getPrototypeOf(ada) === Person.prototype); // true

// Returning an object overrides the fresh instance.
function Override() {
  this.ignored = true;
  return { replaced: true };
}
console.log(new Override()); // { replaced: true }

// Returning a primitive is ignored.
function Primitive() {
  this.kept = true;
  return 42;
}
console.log(new Primitive()); // { kept: true }

// new.target distinguishes new calls from plain calls.
function Guarded() {
  if (!new.target) return new Guarded();
  this.ready = true;
}
console.log(Guarded().ready); // true, no new required

// Arrow functions have no prototype and cannot be constructors.
const Arrow = () => {};
try {
  new Arrow();
} catch (error) {
  console.log(error.name); // TypeError
}`,
      codeLanguage: "javascript",
      explanation:
        "new allocates an object, links the prototype, binds this, runs the constructor, and only lets an explicitly returned object replace the instance.",
      followUpQuestions: [
        "What does a constructor returning an object do to `new`?",
        "How does `new.target` help guard a constructor?",
        "Why can't an arrow function be used with `new`?",
        "What is the difference between `new Array(3)` and `Array.of(3)`?",
      ],
    },
    {
      id: "js-object-copy",
      question:
        "What is the difference between shallow and deep copying, and how do you clone an object?",
      answer: [
        "A **shallow copy** duplicates only the top level, so nested objects are still shared by reference; spread, `Object.assign` and `Array.prototype.slice` are shallow. A **deep copy** recursively duplicates every level; `structuredClone` is the modern built-in for plain data, while JSON round-tripping and hand-written recursion have significant limitations. Plain assignment is neither — it copies the reference.",
        "",
        "## Reference semantics first",
        "`const copy = original` creates a second name for the same object. A shallow copy creates a new top-level container but reuses the values: primitives are copied, objects are shared. Spread `{ ...obj }` copies own enumerable string and symbol keys, evaluates getters into plain values, and does **not** copy the prototype or property descriptors. `Object.assign(target, source)` behaves similarly but mutates the target and triggers its setters, which can have side effects.",
        "",
        "## Deep copy options",
        "`structuredClone(value)` handles cycles, `Date`, `RegExp`, `Map`, `Set`, `ArrayBuffer`, typed arrays and nested plain objects, and supports transferring ownership of buffers. It throws `DataCloneError` for functions, DOM nodes and some host objects, and it does not preserve class prototypes or property descriptors. JSON round-tripping is tempting but lossy: `undefined`, functions and symbols disappear, `Date` becomes a string, `NaN` and `Infinity` become `null`, `Map` and `Set` become `{}`, `BigInt` throws and cycles throw. Recursive cloning with a `WeakMap` can preserve prototypes and handle cycles, at the cost of code you must maintain.",
        "",
        "## Techniques compared",
        "| Technique | Depth | Cycles | Functions | Prototypes |",
        "| --- | --- | --- | --- | --- |",
        "| Spread / `Object.assign` | shallow | n/a | shared | not copied |",
        "| `structuredClone` | deep | yes | throws | not preserved |",
        "| JSON round-trip | deep-ish | throws | dropped | not preserved |",
        "| Recursive + `WeakMap` | deep | yes | can copy refs | can preserve |",
        "| Library `cloneDeep` | deep | yes | configurable | configurable |",
        "",
        "## Example walkthrough",
        "`const original = { nested: { retries: 3 } }; const shallow = { ...original }; shallow.nested.retries = 9;` also changes `original.nested.retries`, because both point at the same nested object. `structuredClone(original)` breaks that link, so the clone can be mutated independently. `structuredClone` also round-trips a self-referencing object correctly, while `JSON.stringify` throws on it. Cloning a class instance with `structuredClone` produces a plain object: `clone instanceof Point` is `false` and methods are gone.",
        "",
        "## Common pitfalls",
        "- Assuming spread is a deep clone and then mutating shared nested state.",
        "- Using JSON for cloning and losing `undefined`, dates, `Map`/`Set` and `BigInt`.",
        "- Forgetting that `Object.assign` invokes setters on the target.",
        "- Expecting frozen source objects to produce frozen copies; clones are mutable.",
        "- Cloning class instances with `structuredClone` and losing their prototype.",
        "- Deep cloning large graphs on every state update and paying a serious performance cost.",
        "",
        "## Production practices",
        "Prefer immutable updates (`{ ...state, nested: { ...state.nested, value } }`) so copying is explicit and minimal. Use `structuredClone` for snapshots of plain data, define a `clone()` method for classes that need one, and avoid JSON as a general-purpose deep clone. Bound the size of structures you clone in hot paths, and add a test with cycles and dates so regressions are caught.",
        "",
        "## Interview soundbite",
        "\"Shallow copies share nested references, deep copies break them — `structuredClone` is the modern default, but it cannot clone functions or preserve class prototypes.\"",
      ].join("\n"),
      code: `const original = {
  name: "config",
  nested: { retries: 3 },
  tags: ["a"],
  createdAt: new Date("2024-01-01"),
};

// Shallow copies share nested references.
const spread = { ...original };
const assigned = Object.assign({}, original);
spread.nested.retries = 9;
console.log(original.nested.retries); // 9 - shared

// structuredClone is a real deep copy for supported values.
const clone = structuredClone(original);
clone.nested.retries = 1;
console.log(original.nested.retries); // 9, unaffected
console.log(clone.createdAt instanceof Date); // true

// It handles cycles that JSON cannot.
const cyclic = { name: "loop" };
cyclic.self = cyclic;
const cyclicClone = structuredClone(cyclic);
console.log(cyclicClone.self === cyclicClone); // true

// JSON round-trip loses data.
const lossy = JSON.parse(JSON.stringify(original));
console.log(lossy.createdAt instanceof Date); // false - now a string

// Functions do not survive structuredClone.
try {
  structuredClone({ fn: () => {} });
} catch (error) {
  console.log(error.name); // DataCloneError
}

// Class instances lose their prototype.
class Point {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
  length() {
    return Math.hypot(this.x, this.y);
  }
}
const pointClone = structuredClone(new Point(3, 4));
console.log(pointClone instanceof Point); // false
console.log(typeof pointClone.length); // "undefined"`,
      codeLanguage: "javascript",
      explanation:
        "Shallow copies share nested references while deep copies break them, and structuredClone is the built-in choice for plain data with limitations.",
      followUpQuestions: [
        "Why does mutating a nested object after a spread affect the original?",
        "What data types does `structuredClone` refuse to clone?",
        "What are the failure modes of `JSON.parse(JSON.stringify(obj))`?",
        "How would you deep clone a class instance and keep its prototype?",
      ],
    },
    {
      id: "js-object-freeze",
      question:
        "What is the difference between Object.freeze, Object.seal, and Object.preventExtensions?",
      answer: [
        "`Object.preventExtensions` blocks adding new properties. `Object.seal` also makes every existing property non-configurable, so it cannot be deleted or redefined. `Object.freeze` additionally makes data properties non-writable, so values cannot be changed. All three are **shallow** and fail silently in sloppy mode but throw `TypeError` in strict mode.",
        "",
        "## Three levels of integrity",
        "`Object.isExtensible`, `Object.isSealed` and `Object.isFrozen` report the current level. Sealing an object implies preventing extensions, and freezing implies sealing. For arrays, freezing makes the elements non-writable and the `length` non-writable, so `push`, `pop`, `sort` and `splice` throw in strict mode. Freezing a typed array that has elements throws a `TypeError` because its elements cannot be made non-writable.",
        "",
        "## What freeze does not do",
        "Freeze is shallow: `Object.freeze({ nested: { b: 2 } })` still allows `obj.nested.b = 3`. Accessor properties keep running their getters and setters, and a setter can mutate state in a closure even though the property itself is frozen. The object's prototype is not frozen, so inherited properties can still be added or changed. `Map` and `Set` contents live in internal slots, so `Object.freeze(new Map())` does not stop `map.set(...)`. And freezing an object is not a security boundary — code that truly wants to mutate it can often work around the restrictions.",
        "",
        "## Integrity levels",
        "| Operation | preventExtensions | seal | freeze |",
        "| --- | --- | --- | --- |",
        "| Add property | blocked | blocked | blocked |",
        "| Delete property | allowed | blocked | blocked |",
        "| Redefine property | allowed | blocked | blocked |",
        "| Write data property | allowed | allowed | blocked |",
        "| `isSealed` | false | true | true |",
        "| `isFrozen` | false | false | true |",
        "",
        "## Example walkthrough",
        "`const config = Object.freeze({ retries: 3, nested: { timeout: 100 } });` makes `config.retries = 5` throw in strict mode, while `config.nested.timeout = 200` succeeds. A recursive `deepFreeze` walks own keys, freezes each child, and uses a `WeakSet` to avoid infinite recursion on cycles. Sealing is useful for records where fields may change but the shape must not, and preventing extensions is useful for namespaces that should not grow accidentally.",
        "",
        "## Common pitfalls",
        "- Assuming `Object.freeze` is deep; nested objects remain mutable.",
        "- Freezing an object and then passing it to a library that mutates its input, which fails only in strict mode.",
        "- Expecting frozen arrays to support `push` or `sort`.",
        "- Forgetting that accessors still execute and can have side effects.",
        "- Relying on freeze for security rather than for catching accidental mutation.",
        "- Deep-freezing large graphs in production without measuring the cost.",
        "",
        "## Production practices",
        "Freeze module-level constants and configuration objects at the boundary, and use a `deepFreeze` helper in development or tests to catch accidental mutation. Prefer immutable update patterns over freezing everything, because copying is often clearer than debugging a silent write. Use TypeScript's `readonly` for compile-time guarantees, and avoid freezing hot objects unless profiling shows no cost.",
        "",
        "## Interview soundbite",
        "\"preventExtensions blocks new keys, seal also blocks delete and redefine, freeze also blocks writes — and all three only protect the top level.\"",
      ].join("\n"),
      code: `"use strict";

// preventExtensions: no new properties, existing ones still writable.
const nonExtensible = Object.preventExtensions({ a: 1 });
nonExtensible.a = 2;
console.log(nonExtensible.a); // 2
try {
  nonExtensible.b = 3;
} catch (error) {
  console.log(error.name); // TypeError in strict mode
}

// seal: no add, no delete, existing values still writable.
const sealed = Object.seal({ a: 1 });
sealed.a = 2;
console.log(sealed.a); // 2
console.log(Reflect.deleteProperty(sealed, "a")); // false
console.log(Object.isSealed(sealed)); // true

// freeze: no add, no delete, no write.
const frozen = Object.freeze({ a: 1, nested: { b: 2 } });
try {
  frozen.a = 99;
} catch (error) {
  console.log(error.name); // TypeError
}
frozen.nested.b = 99; // allowed: the freeze is shallow
console.log(frozen.nested.b); // 99

// Deep freeze with a cycle guard.
function deepFreeze(value, seen = new WeakSet()) {
  if (value === null || typeof value !== "object") return value;
  if (seen.has(value)) return value;
  seen.add(value);
  Object.freeze(value);
  for (const key of Reflect.ownKeys(value)) {
    deepFreeze(value[key], seen);
  }
  return value;
}

const deep = deepFreeze({ nested: { b: 2 } });
try {
  deep.nested.b = 3;
} catch (error) {
  console.log(error.name); // TypeError
}
console.log(Object.isFrozen(deep.nested)); // true`,
      codeLanguage: "javascript",
      explanation:
        "preventExtensions, seal and freeze form three shallow integrity levels that block adding, deleting and writing respectively.",
      followUpQuestions: [
        "Does `Object.freeze` prevent mutation of nested objects?",
        "What happens when you freeze an array and call `push`?",
        "Why does `Object.freeze(new Map())` not prevent `map.set`?",
        "How would you implement a deep freeze that handles cycles?",
      ],
    },
  ],
};

export const jsObjectsPrototypesMeta: Record<string, FrontendQuestionMeta> = {
  "js-prototype-chain": {
    slug: "js-prototype-chain",
    difficulty: "medium",
    priority: "very-high",
    tags: ["prototypes", "inheritance", "objects", "classes"],
    relatedQuestionIds: ["js-class-vs-function", "js-new-keyword", "js-this-binding"],
    estimatedReadMinutes: 6,
    frontendVersions: ["ES2023"],
  },
  "js-this-binding": {
    slug: "js-this-binding-rules",
    difficulty: "hard",
    priority: "very-high",
    tags: ["this", "binding", "call-apply-bind", "arrow-functions"],
    relatedQuestionIds: ["js-prototype-chain", "js-class-vs-function", "js-strict-mode"],
    estimatedReadMinutes: 6,
    frontendVersions: ["ES2023"],
  },
  "js-class-vs-function": {
    slug: "js-classes-vs-constructors",
    difficulty: "medium",
    priority: "high",
    tags: ["classes", "constructors", "inheritance", "syntax"],
    relatedQuestionIds: ["js-prototype-chain", "js-new-keyword", "js-this-binding"],
    estimatedReadMinutes: 5,
    frontendVersions: ["ES2023"],
  },
  "js-new-keyword": {
    slug: "js-new-operator",
    difficulty: "medium",
    priority: "medium",
    tags: ["new", "constructors", "prototypes", "objects"],
    relatedQuestionIds: ["js-prototype-chain", "js-class-vs-function", "js-this-binding"],
    estimatedReadMinutes: 4,
    frontendVersions: ["ES2023"],
  },
  "js-object-copy": {
    slug: "js-shallow-vs-deep-copy",
    difficulty: "hard",
    priority: "high",
    tags: ["objects", "copy", "structuredclone", "immutability"],
    relatedQuestionIds: ["js-types-coercion", "js-object-freeze", "js-equality"],
    estimatedReadMinutes: 6,
    frontendVersions: ["ES2023"],
  },
  "js-object-freeze": {
    slug: "js-freeze-seal-prevent-extensions",
    difficulty: "hard",
    priority: "medium",
    tags: ["objects", "immutability", "freeze", "property-descriptors"],
    relatedQuestionIds: ["js-object-copy", "js-prototype-chain", "js-class-vs-function"],
    estimatedReadMinutes: 5,
    frontendVersions: ["ES2023"],
  },
};

export const jsObjectsPrototypesVisualizations: Record<string, Diagram> = {
  "js-prototype-chain": {
    type: "hierarchy",
    title: "Prototype chain for a Person instance",
    data: [
      {
        label: "person — { name: 'Ada' }",
        color: "primary",
        children: [
          {
            label: "Person.prototype — greet(), constructor",
            color: "info",
            children: [
              {
                label: "Object.prototype — hasOwnProperty(), toString()",
                color: "accent",
                children: [{ label: "null — end of the chain", color: "muted" }],
              },
            ],
          },
        ],
      },
    ],
  },
  "js-this-binding": {
    type: "table-visual",
    title: "this is decided by the call site",
    data: [
      {
        label: "new Fn() — fresh instance",
        color: "primary",
        children: [
          { label: "constructor body runs with this = new object" },
          { label: "returned object can override the instance" },
        ],
      },
      {
        label: "fn.call(obj) — explicit receiver",
        color: "info",
        children: [
          { label: "apply passes an argument array" },
          { label: "bind returns a permanently bound copy" },
        ],
      },
      {
        label: "obj.fn() — implicit receiver",
        color: "accent",
        children: [
          { label: "this is the value before the final dot" },
          { label: "detaching the method loses the receiver" },
        ],
      },
      {
        label: "fn() — default binding",
        color: "warning",
        children: [
          { label: "undefined in strict mode and modules" },
          { label: "global object in sloppy scripts" },
        ],
      },
      {
        label: "arrow fn — lexical this",
        color: "success",
        children: [
          { label: "inherits from the enclosing scope" },
          { label: "call, apply and bind cannot change it" },
        ],
      },
    ],
  },
  "js-class-vs-function": {
    type: "table-visual",
    title: "ES6 class vs constructor function",
    data: [
      {
        label: "Class declaration",
        color: "primary",
        children: [
          { label: "TDZ: unusable before declaration" },
          { label: "new is mandatory" },
          { label: "strict body, non-enumerable methods" },
        ],
      },
      {
        label: "Constructor function",
        color: "warning",
        children: [
          { label: "hoisted and callable without new" },
          { label: "sloppy unless 'use strict'" },
          { label: "prototype methods are enumerable" },
        ],
      },
      {
        label: "Shared machinery",
        color: "success",
        children: [
          { label: "prototype chain and instanceof" },
          { label: "new binding of this" },
          { label: "extends only rewires the same links" },
        ],
      },
    ],
  },
  "js-new-keyword": {
    type: "flow",
    title: "The four steps of the new operator",
    direction: "horizontal",
    data: [
      { label: "new Person('Ada')\nconstructor call", color: "info" },
      { label: "Create\nempty object", color: "primary" },
      { label: "Link\n[[Prototype]]", color: "accent" },
      { label: "Bind this\nrun body", color: "warning" },
      { label: "Return object\nunless one returned", color: "success" },
    ],
  },
  "js-object-copy": {
    type: "layers",
    title: "Shallow copy vs deep copy vs JSON round-trip",
    data: [
      {
        label: "Shallow copy — spread, Object.assign, slice",
        color: "warning",
        children: [
          { label: "top-level properties duplicated" },
          { label: "nested objects still shared" },
          { label: "cheap and predictable" },
        ],
      },
      {
        label: "Deep copy — structuredClone or recursion",
        color: "success",
        children: [
          { label: "every level duplicated" },
          { label: "cycles supported by structuredClone" },
          { label: "functions and DOM nodes rejected" },
        ],
      },
      {
        label: "JSON round-trip — lossy deep clone",
        color: "accent",
        children: [
          { label: "Date becomes a string" },
          { label: "undefined, functions and symbols dropped" },
          { label: "throws on cycles and BigInt" },
        ],
      },
    ],
  },
  "js-object-freeze": {
    type: "table-visual",
    title: "preventExtensions vs seal vs freeze",
    data: [
      {
        label: "preventExtensions — no new keys",
        color: "warning",
        children: [
          { label: "add keys: blocked" },
          { label: "delete keys: allowed" },
          { label: "modify values: allowed" },
        ],
      },
      {
        label: "seal — fixed shape",
        color: "info",
        children: [
          { label: "new keys: blocked" },
          { label: "delete keys: blocked" },
          { label: "writable values: allowed" },
        ],
      },
      {
        label: "freeze — read-only top level",
        color: "success",
        children: [
          { label: "extra keys: blocked" },
          { label: "remove keys: blocked" },
          { label: "reassign values: blocked" },
        ],
      },
      {
        label: "All three — shallow only",
        color: "muted",
        children: [
          { label: "nested objects stay mutable" },
          { label: "accessors still execute" },
          { label: "strict mode throws instead of ignoring" },
        ],
      },
    ],
  },
};
