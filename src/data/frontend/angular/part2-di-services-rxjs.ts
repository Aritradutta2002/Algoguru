import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "../types";

export const diServicesRxjsTopic: InterviewTopic = {
  id: "ng-di-services-rxjs",
  title: "Dependency Injection, Services & RxJS",
  icon: "🔌",
  questions: [
    {
      id: "ng-di-injector-hierarchy",
      question:
        "How does Angular's dependency injection work, and how does the injector hierarchy resolve a dependency?",
      answer: `Angular's DI is a hierarchical, token-based lookup system. Components, directives, and lazy routes create injectors arranged in two parallel trees — element injectors that mirror the component template and environment injectors that hold app- and route-level providers. When a class asks for a dependency via constructor injection or \`inject()\`, Angular walks up from the requesting injector and returns the first matching provider, or throws a \`NullInjectorError\` unless the lookup is marked \`optional\`.

## Two Trees, One Resolution Order

- **ElementInjector tree** — one injector per component/directive instance, created from its \`providers\` and \`viewProviders\` metadata. It mirrors the DOM and component hierarchy.
- **EnvironmentInjector tree** — the root injector created at bootstrap from \`bootstrapApplication\` providers, plus child environment injectors created for lazy-loaded routes (\`loadChildren\`, route-level \`providers\`) or manually via \`createEnvironmentInjector\`.

Resolution starts in the requesting component's element injector, walks up through ancestor element injectors, then falls back to the environment injector associated with that view and finally the root. \`providers\` are visible to the component's view children and content children; \`viewProviders\` are visible only to view children, not to projected content.

## Resolution Walkthrough

1. \`ChildComponent\` calls \`inject(LoggerService)\` in a field initializer.
2. Angular checks \`ChildComponent\`'s element injector — no provider is registered.
3. It walks to the parent \`FeatureComponent\`, whose \`providers\` array supplies a \`LoggerService\` factory. That instance wins; the root singleton is never used for this subtree.
4. If \`FeatureComponent\` had not provided it, lookup would continue to the route environment injector and then the root, returning the \`providedIn: 'root'\` singleton.

Lookup modifiers change the walk:

| Modifier | Effect | Typical use |
|---|---|---|
| default | Walk element tree, then environment tree | Almost every service |
| \`self: true\` | Only the current injector | Force a locally provided token |
| \`host: true\` | Stop at the host component boundary | Directive that must not see parent providers |
| \`skipSelf: true\` | Start at the parent injector | Decorators/enhancers that wrap an existing provider |
| \`optional: true\` | Return \`null\` instead of throwing | Feature-detected or optional tokens |

Angular also supports \`InjectionToken<T>\` with a \`factory\` for non-class dependencies and \`HostAttributeToken\` for host attributes.

## Common Pitfalls

- Calling \`inject()\` inside a method, \`setTimeout\`, or subscription callback throws \`NG0203\` because it runs outside an injection context. Capture the dependency in a field, or pass an \`Injector\` and use \`runInInjectionContext\`.
- Providing the same token at several levels and assuming the root instance wins — the nearest provider always wins.
- Expecting projected content to see the host's \`viewProviders\`; projected content resolves against the parent's element injector.
- Providing a stateful service in a component's \`providers\` while expecting an app-wide singleton; each component instance gets its own copy.

## Best Practices

- Prefer \`inject()\` in field initializers for concise, inheritance-friendly code.
- Default to \`providedIn: 'root'\`, scope to a route's \`providers\` for feature singletons, and to a component's \`providers\` for widget-local state.
- Use \`InjectionToken\` for config objects and interfaces, and \`readonly\` fields for injected services.
- Write factory providers with \`inject()\` so they participate in the same hierarchy.

## Interview Soundbite

"Angular DI is first-match-wins: start at the requesting element injector, walk up the component tree, then fall back into the environment injector tree — and modifiers let you stop or skip parts of that walk."`,
      code: `import { Component, inject, Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LoggerService {
  log(msg: string) { console.log('[root]', msg); }
}

// Parent component shadows the root token with its own provider.
@Component({
  selector: 'app-feature',
  standalone: true,
  providers: [LoggerService], // element injector of FeatureComponent owns this instance
  template: '<app-child />',
})
export class FeatureComponent {
  private readonly logger = inject(LoggerService); // resolves FeatureComponent's instance
}

@Component({ selector: 'app-child', standalone: true, template: '' })
export class ChildComponent {
  // Walk up: Child element injector -> Feature element injector -> root environment injector
  private readonly logger = inject(LoggerService); // gets FeatureComponent's instance

  // Modifiers change how far / where the lookup walks
  private readonly selfOnly = inject(LoggerService, { self: true, optional: true }); // null: no own provider
  private readonly fromHost = inject(LoggerService, { host: true }); // stops at host boundary

  constructor() {
    this.logger.log('child created'); // logged by the FeatureComponent-scoped instance
  }
}`,
      codeLanguage: "typescript",
      explanation:
        "Angular resolves tokens by walking up the element injector tree and falling back to the environment injector tree, returning the nearest matching provider.",
      followUpQuestions: [
        "What is the difference between `providers` and `viewProviders` with content projection?",
        "When would you use `skipSelf` or `host` lookup modifiers?",
        "How do lazy-loaded route providers create their own environment injector?",
        "Why does calling `inject()` inside `ngOnInit` or a callback throw NG0203?",
      ],
    },
    {
      id: "ng-providedin-root-vs-component",
      question:
        "What is the difference between `providedIn: 'root'` and providing a service in a component's `providers` array?",
      answer: `\`providedIn: 'root'\` registers a tree-shakable provider in the root environment injector, so the whole application shares one singleton instance and the service is excluded from the bundle if nothing injects it. Listing the service in a component's \`providers\` array creates a new instance owned by that component's element injector, shared only with its descendants and destroyed when the component is destroyed.

## Where the Instance Lives

The key question is always: **which injector owns the instance?** With \`providedIn: 'root'\`, the root environment injector owns it for the lifetime of the app, including across eagerly and lazily loaded routes. With a component-level \`providers: [CartDraft]\`, each instance of that component creates its own element injector and its own \`CartDraft\`; child components that inject \`CartDraft\` receive their ancestor's instance, and when the component is removed Angular destroys that injector and runs the service's \`ngOnDestroy\` or \`DestroyRef\` callbacks.

A third option is \`providers\` on a lazy route: it creates a child environment injector shared by that feature's routes, giving you a "feature singleton" that is created only when the feature loads and lives until the route injector is destroyed.

## Comparison

| Aspect | \`providedIn: 'root'\` | Component \`providers\` | Route \`providers\` |
|---|---|---|---|
| Scope | Entire application | One component instance and its descendants | One lazy feature/route subtree |
| Lifetime | App lifetime | Component lifetime | Route injector lifetime |
| Tree-shakable | Yes, dropped when unused | No, tied to the component | No, tied to the lazy chunk |
| Lazy load behavior | One shared instance everywhere | New instance per component instance | New instance when feature loads |
| Best for | API clients, auth, global stores | Widget-local UI state, drafts | Feature stores, feature config |

\`providedIn: 'any'\` is a niche middle ground: it creates one instance per injector that loads it, which in standalone apps effectively means one per lazy-loaded route chunk. Prefer explicit component or route providers when you want that scope, because it is easier to read.

## Example: Shared Logger vs Local Cart Panels

A \`LoggerService\` with \`providedIn: 'root'\` is shared by every component, so logs carry consistent context and one HTTP configuration is reused. A \`CartPanelComponent\` that declares \`providers: [CartDraft]\` gives each panel its own editable draft, so two panels side by side do not overwrite each other. A factory provider can pull in root dependencies while still scoping the result:

\`{ provide: CART_DEFAULTS, useFactory: () => ({ currency: 'EUR' }) }\`

The factory runs inside the component's injector, so dependencies resolve from that injector upward, and \`DestroyRef.onDestroy()\` inside the service cleans up timers or subscriptions automatically when the panel goes away.

## Common Pitfalls

- Adding \`HttpClient\`, an auth store, or a WebSocket service to a component's \`providers\` and accidentally creating a second instance with separate state.
- Assuming every \`providers\` entry is tree-shakable. Component-provided services are referenced by the component and stay in that chunk.
- Mutating a root singleton with per-screen or per-user transient state, causing state to bleed between pages and tests.
- Forgetting teardown in a component-provided service that opens timers, DOM listeners, or subscriptions; use \`ngOnDestroy\` or \`onDestroy\`.

## Best Practices

- Start with \`providedIn: 'root'\`; narrow scope only when you need isolation or lifecycle-bound cleanup.
- Use route-level \`providers\` for feature state stores so leaving the feature frees memory.
- Use an \`InjectionToken\` plus a factory for configuration that depends on runtime values like \`PLATFORM_ID\`.
- Keep services stateless where possible, or expose signals/observables instead of public mutable properties.

## Interview Soundbite

"One per app goes in \`root\`, one per feature goes on the route, and one per widget goes in the component's \`providers\` — choose the injector that matches the lifetime you actually want."`,
      code: `import { Component, DestroyRef, inject, Injectable, InjectionToken } from '@angular/core';

// 1) App-wide singleton: tree-shaken if nothing injects it
@Injectable({ providedIn: 'root' })
export class LoggerService {
  log(msg: string) { console.log('[app]', msg); }
}

export interface CartDefaults { currency: string; }
export const CART_DEFAULTS = new InjectionToken<CartDefaults>('CART_DEFAULTS', {
  providedIn: 'root',
  factory: () => ({ currency: 'USD' }),
});

// 2) Component-scoped service: one instance per owning component
@Injectable()
export class CartDraft {
  private readonly destroyRef = inject(DestroyRef);
  items: string[] = [];
  constructor() {
    // Runs when the owning component's injector is destroyed
    this.destroyRef.onDestroy(() => console.debug('cart draft destroyed'));
  }
}

@Component({
  selector: 'app-cart-panel',
  standalone: true,
  providers: [
    CartDraft, // new instance per CartPanelComponent instance
    { provide: CART_DEFAULTS, useFactory: () => ({ currency: 'EUR' }) }, // shadows root token
  ],
  template: '<app-cart-lines />',
})
export class CartPanelComponent {
  private readonly logger = inject(LoggerService); // root singleton, shared app-wide
  readonly draft = inject(CartDraft);              // this panel's private instance

  constructor() { this.logger.log('panel created'); }
  // Descendants injecting CartDraft share this instance; sibling panels get their own.
}`,
      codeLanguage: "typescript",
      explanation:
        "`providedIn: 'root'` yields one tree-shakable app-wide singleton owned by the root injector, while component providers create per-component instances with a lifecycle bound to that component.",
      followUpQuestions: [
        "How would you create a singleton that is shared only within a lazy-loaded feature?",
        "What does `providedIn: 'any'` do, and why is it rarely needed?",
        "How can a component-provided service clean up timers when its component is destroyed?",
        "Why is putting an auth store in a component's `providers` array a common bug?",
      ],
    },
    {
      id: "ng-observables-vs-promises-operators",
      question:
        "How do RxJS Observables differ from Promises, and which operators do you use for common async tasks?",
      answer: `Observables are lazy, cancellable, multi-value streams you compose with operators; Promises are eager, single-value handles that you cannot cancel. Angular uses observables for events, router state, forms, and HTTP — an \`HttpClient\` call emits one response and completes, but unsubscribing cancels the in-flight request. Operators are pure functions combined with \`pipe()\` that transform, filter, combine, or flatten streams before anything subscribes.

## Mental Model

- **Promise** — work starts when the promise is created; it resolves or rejects exactly once; handlers are not cancellable; it is not a pipeline.
- **Observable** — nothing happens until subscription; the producer runs per subscriber (cold by default); it can emit zero, one, or many values, then complete or error; the subscription's teardown unsubscribes and cancels in-flight work.
- **Operators** — declarative steps such as \`map\`, \`filter\`, \`debounceTime\`, \`distinctUntilChanged\`, \`catchError\`, \`retry\`, and higher-order mapping operators that flatten an inner observable.

## Higher-Order Mapping Operators

| Operator | Behavior when a new outer value arrives | Use for |
|---|---|---|
| \`switchMap\` | Unsubscribes from the previous inner observable | Search-as-you-type, route params, latest-wins loads |
| \`mergeMap\` | Keeps all inner observables running concurrently | Parallel independent requests |
| \`concatMap\` | Queues inner observables and runs them in order | Ordered writes, sequential uploads |
| \`exhaustMap\` | Ignores new outer values while an inner subscription is active | Double-submit protection, refresh buttons |

## Search Box Walkthrough

Starting from a form control or input stream, the pipeline reads like a specification:

1. \`debounceTime(300)\` waits for typing to pause.
2. \`distinctUntilChanged()\` skips unchanged queries.
3. \`switchMap(term => api.search(term))\` cancels the previous request when a newer query arrives, preventing stale responses from overwriting fresh ones.
4. \`catchError(() => of([]))\` placed **inside** the \`switchMap\` keeps the outer stream alive after a failed search; placed after it, an error would terminate the whole pipeline.
5. The template subscribes with \`| async\`, or the component converts the stream with \`toSignal()\`, so teardown is automatic.

## Observable vs Promise

| Aspect | Observable | Promise |
|---|---|---|
| Emission count | 0 to many values | Exactly one resolution |
| Eagerness | Lazy — runs on subscribe | Eager — starts immediately |
| Cancellation | Unsubscribe through teardown | Not cancellable natively |
| Composition | Rich operator library | \`.then\`, \`await\`, combinators |
| Angular examples | \`HttpClient\`, \`valueChanges\`, router events | \`fetch\`, \`firstValueFrom\`, async validators |

## Common Pitfalls

- Nested \`subscribe()\` calls inside another \`subscribe()\`; flatten with \`switchMap\` or \`mergeMap\` instead.
- Calling a cold HTTP observable in a template or twice without \`shareReplay\`, causing duplicate requests.
- Putting \`catchError\` at the end of a long-lived stream, which kills the stream after the first error.
- Using the deprecated \`toPromise()\`; use \`firstValueFrom\` or \`lastValueFrom\` at imperative boundaries.
- Forgetting that returning an observable from \`map\` produces a nested observable — use a flattening operator when the mapping function returns a stream.

## Best Practices

- Keep streams declarative: build them in services and subscribe at the edge (template \`async\` pipe, \`toSignal()\`, or an effect for side effects only).
- Use \`switchMap\` for reads tied to the latest input, and \`concatMap\` when ordering matters.
- Use \`tap\` for logging and debugging, not for mutating unrelated state.
- Convert one-shot imperative calls with \`firstValueFrom\` and handle rejection explicitly.

## Interview Soundbite

"Promises are eager single values you cannot cancel; observables are lazy pipelines that can emit many values and be cancelled by unsubscribing — pick the flattening operator that matches your concurrency semantics."`,
      code: `import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap } from 'rxjs';

interface SearchResult { id: number; title: string; }

@Component({
  selector: 'app-product-search',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: \`
    <input [formControl]="query" placeholder="Search products" />
    @for (hit of results(); track hit.id) { <li>{{ hit.title }}</li> }
  \`,
})
export class ProductSearchComponent {
  private readonly http = inject(HttpClient);
  readonly query = new FormControl('', { nonNullable: true });

  // Lazy pipeline: nothing runs until toSignal subscribes; teardown is automatic.
  readonly results = toSignal(
    this.query.valueChanges.pipe(
      debounceTime(300),                          // wait for a pause in typing
      map(term => term.trim()),
      distinctUntilChanged(),                     // ignore identical queries
      switchMap(term => term                    // cancel the previous HTTP call
        ? this.http.get<SearchResult[]>('/api/search', { params: { q: term } })
        : of([] as SearchResult[])),
      catchError(() => of([] as SearchResult[])), // keep the outer stream alive
    ),
    { initialValue: [] as SearchResult[] },
  );
}`,
      codeLanguage: "typescript",
      explanation:
        "Observables are lazy and cancellable pipelines composed with operators such as `debounceTime`, `distinctUntilChanged`, and `switchMap`, while promises are eager single values.",
      followUpQuestions: [
        "When would you choose `concatMap` or `exhaustMap` over `switchMap`?",
        "What happens if you put `catchError` outside instead of inside `switchMap`?",
        "How do you consume an observable as a promise in an imperative method?",
        "Why does subscribing twice to an HTTP observable trigger two requests, and how do you share it?",
      ],
    },
    {
      id: "ng-rxjs-subjects-multicasting",
      question:
        "Compare Subject, BehaviorSubject, ReplaySubject, and AsyncSubject. When do you need `share()` or `shareReplay()`?",
      answer: `A \`Subject\` is both an observable and an observer: you push values with \`next()\`, and every current subscriber receives them, so it multicasts one stream to many consumers. \`BehaviorSubject\` stores a current value and immediately replays the latest value to new subscribers, \`ReplaySubject\` buffers a configurable number of past values (or a time window) and replays them, and \`AsyncSubject\` emits only the final value once the source completes. \`share()\` and \`shareReplay()\` convert a cold observable into a shared multicast stream.

## Mental Model: Hot vs Cold

A cold observable — for example \`http.get\` or \`of(1)\` — creates a new producer for every subscriber; two subscriptions mean two requests and two independent value sequences. A \`Subject\` is hot: subscribers join a live stream and only see emissions that happen after they subscribe. That makes a plain \`Subject\` a poor fit for "current state", because a component subscribing one tick late misses the latest value. \`BehaviorSubject\` solves that by requiring an initial value and replaying the latest emission, so later subscribers are never left without state.

\`ReplaySubject(3)\` keeps the last three emissions and replays them to newcomers; \`ReplaySubject(1, 5000)\` adds a five-second freshness window. \`AsyncSubject\` waits for \`complete()\` and then emits just the final value to all subscribers, making it promise-like and suited to "final result of a computation" rather than live state.

## Multicasting Cold Streams

\`share()\` subscribes to the source once and routes emissions through a subject to all subscribers. \`shareReplay({ bufferSize: 1, refCount: true })\` additionally caches the last emission for late subscribers — ideal for reference data or a user profile loaded over HTTP. \`refCount: true\` tears down the source when the subscriber count drops to zero, avoiding a permanently live subscription; without it, the source stays subscribed and keeps stale data or leaks resources.

## Subjects Compared

| Type | Needs initial value | Late subscriber receives | Emits on complete | Typical use |
|---|---|---|---|---|
| \`Subject\` | No | Nothing until the next \`next()\` | No | Event bus, one-off notifications |
| \`BehaviorSubject\` | Yes | Latest value immediately | No | Current state: user, theme, filter |
| \`ReplaySubject\` | No | Last N values or time window | No | History, chat log, recent events |
| \`AsyncSubject\` | No | Final value when completed | Yes | Single final result |
| \`shareReplay(1)\` | No | Cached latest value | Passes through | Cached HTTP or derived stream |

## Common Pitfalls

- Exposing a \`BehaviorSubject\` publicly so any component can call \`.next()\`, turning state changes into untraceable mutations. Keep it private, expose \`asObservable()\` or a signal, and provide explicit setter methods.
- Using \`shareReplay(1)\` without \`refCount: true\` on a stream that should stop when nobody listens, keeping the source alive forever.
- Unbounded \`ReplaySubject\` buffers growing with every event and retaining memory.
- Forgetting to \`complete()\` a subject when its owning service is destroyed, leaving subscribers attached.
- Relying on a plain \`Subject\` for state and losing the current value for components created afterward.

## Best Practices

- Use signals for synchronous local or shared UI state; reach for RxJS subjects for streams of events and async workflows.
- Encapsulate subjects in services with read-only observables and named intent methods such as \`setUser()\` or \`addFilter()\`.
- Wrap cached HTTP streams with \`shareReplay({ bufferSize: 1, refCount: true })\` and consider \`toSignal()\` for template consumption.
- Prefer \`Subject\` plus \`takeUntilDestroyed()\` over manual subscription lists for event pipelines.

## Interview Soundbite

"A Subject is a multicast bridge, BehaviorSubject adds a current value, ReplaySubject adds history, AsyncSubject emits the final value on completion, and \`shareReplay({ refCount: true })\` gives a cold stream those same shared, cached semantics."`,
      code: `import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject, map } from 'rxjs';

interface User { id: number; name: string; }

@Injectable({ providedIn: 'root' })
export class SessionStore {
  // BehaviorSubject = current value: new subscribers receive the latest user immediately
  private readonly userSubject = new BehaviorSubject<User | null>(null);
  readonly user$: Observable<User | null> = this.userSubject.asObservable(); // read-only view

  // Subject = event bus: subscribers only receive events emitted after subscribing
  private readonly logoutRequests = new Subject<void>();
  readonly logoutRequested$ = this.logoutRequests.asObservable();

  // Derived stream stays multicast through the BehaviorSubject
  readonly displayName$ = this.user$.pipe(map(user => user?.name ?? 'Guest'));

  setUser(user: User): void {
    this.userSubject.next(user); // encapsulate writes behind intent methods
  }

  requestLogout(): void {
    this.logoutRequests.next(); // consumers opt in with takeUntilDestroyed()
  }
}

// Component usage:
// session.user$.pipe(takeUntilDestroyed()).subscribe(...)   -> gets current value at once
// session.logoutRequested$.subscribe(...)                    -> only future events
// session.displayName$ | async                               -> template auto-unsubscribes`,
      codeLanguage: "typescript",
      explanation:
        "Subjects multicast values to current subscribers, with BehaviorSubject replaying the latest value, ReplaySubject replaying history, AsyncSubject emitting the final value on completion, and `shareReplay` giving cold streams shared cached behavior.",
      followUpQuestions: [
        "What is the difference between `share()` and `shareReplay({ bufferSize: 1, refCount: true })`?",
        "Why is a plain `Subject` a poor choice for storing current UI state?",
        "What happens to a `shareReplay(1)` source when all subscribers unsubscribe?",
        "When would you prefer a signal over a `BehaviorSubject`?",
      ],
    },
    {
      id: "ng-unsubscribe-memory-leaks",
      question:
        "How do RxJS subscriptions cause memory leaks in Angular, and what unsubscribe patterns should you use?",
      answer: `Every explicit \`subscribe()\` on a long-lived or infinite observable — DOM events, router events, \`FormControl.valueChanges\`, shared subjects, intervals — creates a subscription that keeps its callbacks and captured references alive until it is unsubscribed. Because root-provided services and global event sources outlive components, a forgotten subscription can keep a destroyed component reachable, keep side effects firing, and duplicate work. The default fix is to let Angular own the subscription with the \`async\` pipe or \`toSignal()\`, or to bind teardown to the component's lifetime with \`takeUntilDestroyed()\`.

## Why Leaks Happen

Picture the object graph: a root-level observable holds its observers; each observer closes over the component instance; the component references its template, children, and services. If the observable never completes and nobody unsubscribes, garbage collection cannot reclaim the component. Symptoms include handlers firing after a component is gone, duplicate HTTP calls each time a view is opened, stale data overwriting fresh state, and steadily growing memory. One-shot HTTP calls complete on their own, so they rarely leak memory, but unsubscribing still cancels the request and prevents wasted network work.

## Teardown Patterns

| Pattern | How it works | When to use |
|---|---|---|
| \`async\` pipe | Template subscribes and unsubscribes when the view is destroyed | Observables rendered in templates |
| \`toSignal()\` | Creates a signal and unsubscribes when its injection context is destroyed | Bridging observables into signal templates |
| \`takeUntilDestroyed()\` | Operator wired to the current \`DestroyRef\` | Subscriptions in a component or service with an injection context |
| \`takeUntil(destroy$)\` | Component \`Subject\` completed in \`ngOnDestroy\` | Legacy code or reusable helpers |
| Manual \`Subscription\` bag | Add subscriptions and unsubscribe together | A few imperative subscriptions |
| \`firstValueFrom\` / \`take(1)\` | Stream completes after the first value | One-shot calls, guards, route resolvers |

A subtle detail: \`takeUntilDestroyed()\` needs an injection context to find \`DestroyRef\`. It works in field initializers and constructors, but inside \`ngOnInit\` you must pass the injector's \`DestroyRef\` explicitly: \`takeUntilDestroyed(this.destroyRef)\`.

## Walkthrough: A Detail Page

A component loads a user whenever the route parameter changes and also runs a timer. Both are infinite or re-triggered streams:

1. The route \`paramMap\` pipeline is converted with \`toSignal(...)\`, so Angular unsubscribes when the component is destroyed.
2. The timer subscription uses \`takeUntilDestroyed(this.destroyRef)\`, which works even where no injection context is available.
3. A manual listener or interval is cleaned up through \`DestroyRef.onDestroy()\`.

## Common Pitfalls

- Calling \`takeUntilDestroyed()\` without arguments inside \`ngOnInit\`, \`ngAfterViewInit\`, or an event callback, which throws because those are not injection contexts.
- Using \`takeUntil(this.destroy$)\` and forgetting \`this.destroy$.next()\` in \`ngOnDestroy\`; the notifier must emit for teardown to run.
- Subscribing inside a method that is called repeatedly, accumulating subscriptions on the same subject.
- Assuming HTTP subscriptions never need teardown: they complete, but they can still race and overwrite newer state if not cancelled with \`switchMap\`.
- Forgetting to unsubscribe from \`router.events\` or \`Location\` streams in long-lived services.

## Best Practices

- Make the \`async\` pipe or \`toSignal()\` your default; treat manual \`subscribe()\` as a deliberate choice.
- Store \`private readonly destroyRef = inject(DestroyRef)\` and pass it to \`takeUntilDestroyed(this.destroyRef)\` wherever no injection context is available.
- Prefer \`switchMap\` for route-driven loads so prior requests cancel automatically.
- Use \`DestroyRef.onDestroy()\` for non-RxJS resources such as timers, observers, and DOM listeners.

## Interview Soundbite

"Root-level streams outlive components, so every manual subscription on one needs a teardown tied to the component — let the \`async\` pipe or \`toSignal\` own it, or pass a \`DestroyRef\` to \`takeUntilDestroyed\`."`,
      code: `import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { catchError, interval, map, of, switchMap } from 'rxjs';
import { UserApi } from './user-api'; // providedIn: 'root' HTTP service

@Component({
  selector: 'app-user-detail',
  standalone: true,
  template: '{{ user()?.name }} — ticks: {{ ticks() }}',
})
export class UserDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(UserApi);
  private readonly destroyRef = inject(DestroyRef);

  // 1) toSignal owns the subscription and unsubscribes with the component's injector
  readonly user = toSignal(
    this.route.paramMap.pipe(
      map(params => params.get('id')!),
      switchMap(id => this.api.getUser(id).pipe(catchError(() => of(null)))),
    ),
    { initialValue: null },
  );

  // 2) Explicit DestroyRef works even outside an injection context
  readonly ticks = toSignal(
    interval(1000).pipe(takeUntilDestroyed(this.destroyRef)),
    { initialValue: 0 },
  );

  // 3) Non-RxJS cleanup is bound to the same component lifetime
  ngOnInit(): void {
    const id = setInterval(() => console.debug('heartbeat'), 5000);
    this.destroyRef.onDestroy(() => clearInterval(id));
  }
}`,
      codeLanguage: "typescript",
      explanation:
        "Subscriptions on infinite or shared streams keep destroyed components alive, so let the `async` pipe or `toSignal` own them or bind teardown with `takeUntilDestroyed(destroyRef)` and `DestroyRef.onDestroy()`.",
      followUpQuestions: [
        "Why does `takeUntilDestroyed()` without arguments fail inside `ngOnInit`?",
        "What is the difference between `takeUntilDestroyed()` and `takeUntil(destroy$)`?",
        "Do HTTP subscriptions cause memory leaks, and why should you still cancel them?",
        "How does `toSignal()` know when to unsubscribe?",
      ],
    },
  ],
};

export const diServicesRxjsMeta: Record<string, FrontendQuestionMeta> = {
  "ng-di-injector-hierarchy": {
    slug: "angular-di-injector-hierarchy",
    difficulty: "medium",
    priority: "very-high",
    tags: ["dependency-injection", "injectors", "services", "angular-architecture"],
    relatedQuestionIds: [
      "ng-providedin-root-vs-component",
      "ng-functional-guards-resolvers",
      "ng-unsubscribe-memory-leaks",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["Angular 15+", "Angular 17+", "Angular 20"],
  },
  "ng-providedin-root-vs-component": {
    slug: "providedin-root-vs-component-providers",
    difficulty: "medium",
    priority: "high",
    tags: ["dependency-injection", "providedin", "tree-shaking", "service-scope"],
    relatedQuestionIds: [
      "ng-di-injector-hierarchy",
      "ng-unsubscribe-memory-leaks",
      "ng-defer-lazy-loading-images",
    ],
    estimatedReadMinutes: 4,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-observables-vs-promises-operators": {
    slug: "rxjs-observables-vs-promises-operators",
    difficulty: "easy",
    priority: "very-high",
    tags: ["rxjs", "observables", "promises", "operators", "async"],
    relatedQuestionIds: [
      "ng-rxjs-subjects-multicasting",
      "ng-unsubscribe-memory-leaks",
      "ng-http-interceptors",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-rxjs-subjects-multicasting": {
    slug: "rxjs-subjects-and-multicasting",
    difficulty: "medium",
    priority: "high",
    tags: ["rxjs", "subjects", "multicasting", "sharereplay", "state"],
    relatedQuestionIds: [
      "ng-observables-vs-promises-operators",
      "ng-unsubscribe-memory-leaks",
      "ng-providedin-root-vs-component",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-unsubscribe-memory-leaks": {
    slug: "rxjs-unsubscribe-memory-leaks",
    difficulty: "easy",
    priority: "high",
    tags: ["rxjs", "unsubscribe", "memory-leaks", "takeuntildestroyed", "async-pipe"],
    relatedQuestionIds: [
      "ng-observables-vs-promises-operators",
      "ng-rxjs-subjects-multicasting",
      "ng-change-detection-strategies",
    ],
    estimatedReadMinutes: 4,
    frontendVersions: ["Angular 16+", "Angular 17+", "Angular 20"],
  },
};

export const diServicesRxjsViz: Record<string, Diagram> = {
  "ng-di-injector-hierarchy": {
    type: "hierarchy",
    title: "Injector Hierarchy & Token Lookup Path",
    data: [
      {
        label: "Root EnvironmentInjector — providedIn: 'root' singletons",
        color: "primary",
        children: [
          {
            label: "PlatformInjector — platform-level providers",
            color: "muted",
          },
          {
            label: "Route EnvironmentInjector — lazy route providers",
            color: "accent",
            children: [
              {
                label: "AppComponent ElementInjector — providers: [] (lookup falls back to route/root)",
                color: "info",
                children: [
                  {
                    label: "FeatureComponent ElementInjector — providers: [LoggerService] (match)",
                    color: "success",
                    children: [
                      {
                        label: "ChildComponent ElementInjector — inject(LoggerService) starts here",
                        color: "warning",
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  "ng-providedin-root-vs-component": {
    type: "table-visual",
    title: "Service Provider Scopes Compared",
    data: [
      {
        label: "providedIn: 'root' — App-wide singleton",
        color: "primary",
        children: [
          { label: "Owned by root environment injector" },
          { label: "One shared instance across eager + lazy routes" },
          { label: "Tree-shakable: dropped if never injected" },
          { label: "Best for HTTP, auth, global stores" },
        ],
      },
      {
        label: "Component providers: [Service] — Per-component instance",
        color: "info",
        children: [
          { label: "Owned by that component's element injector" },
          { label: "Fresh instance for every component instance" },
          { label: "Shared with view + content children only" },
          { label: "Destroyed with the component (DestroyRef fires)" },
        ],
      },
      {
        label: "Route providers: [Service] — Feature singleton",
        color: "accent",
        children: [
          { label: "Child environment injector for lazy routes" },
          { label: "Created when feature loads, shared by its routes" },
          { label: "Freed when the route injector is destroyed" },
          { label: "Best for feature stores and config" },
        ],
      },
      {
        label: "providedIn: 'any' — Per-loader instance",
        color: "warning",
        children: [
          { label: "One instance per injector that loads it" },
          { label: "Effectively one per lazy chunk in standalone apps" },
          { label: "Rarely needed; explicit scoping is clearer" },
        ],
      },
    ],
  },
  "ng-observables-vs-promises-operators": {
    type: "flow",
    title: "Reactive Search Pipeline (Observable Operators)",
    direction: "horizontal",
    data: [
      {
        label: "Search input\nvalueChanges stream",
        color: "info",
        children: [{ label: "lazy until subscribed" }],
      },
      {
        label: "debounceTime(300)\nwait for typing pause",
        color: "primary",
      },
      {
        label: "distinctUntilChanged\nskip identical terms",
        color: "primary",
      },
      {
        label: "switchMap\ncancel previous HTTP call",
        color: "accent",
      },
      {
        label: "catchError\nfallback to []",
        color: "warning",
      },
      {
        label: "toSignal / async pipe\nrender + auto teardown",
        color: "success",
      },
    ],
  },
  "ng-rxjs-subjects-multicasting": {
    type: "graph",
    title: "shareReplay Multicasting a Cold Source",
    data: {
      nodes: [
        { id: "cold", label: "Cold", x: 6, y: 50, color: "primary" },
        { id: "share", label: "Share", x: 32, y: 50, color: "accent" },
        { id: "subA", label: "Sub A", x: 62, y: 14, color: "info" },
        { id: "subB", label: "Sub B", x: 62, y: 50, color: "info" },
        { id: "late", label: "Late", x: 62, y: 86, color: "success" },
      ],
      edges: [
        { from: "cold", to: "share", label: "single subscription", directed: true },
        { from: "share", to: "subA", label: "live emission", directed: true },
        { from: "share", to: "subB", label: "live emission", directed: true },
        { from: "share", to: "late", label: "replays cached last value", directed: true },
      ],
      directed: true,
      highlightPath: ["cold", "share", "late"],
    },
  },
  "ng-unsubscribe-memory-leaks": {
    type: "flow",
    title: "Subscription Lifetime Bound to a Component",
    direction: "vertical",
    data: [
      {
        label: "Component created\nfield init / ngOnInit",
        color: "info",
        children: [{ label: "toSignal() / async pipe / takeUntilDestroyed()" }],
      },
      {
        label: "Stream active\nemissions delivered",
        color: "primary",
        children: [{ label: "route params, timers, shared subjects" }],
      },
      {
        label: "Component destroyed\nDestroyRef emits",
        color: "warning",
      },
      {
        label: "Teardown runs automatically\nsubscription unsubscribed, resources freed",
        color: "success",
      },
    ],
  },
};
