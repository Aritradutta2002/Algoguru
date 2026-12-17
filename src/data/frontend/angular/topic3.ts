import type { InterviewTopic } from "../types";

export const ngChangeDetectionTopic: InterviewTopic = {
  id: "ng-change-detection",
  title: "Change Detection, Zone.js & Signals",
  icon: "⚡",
  questions: [
    {
      id: "ng-change-detection-strategies",
      question:
        "How does Angular change detection work, and what is the difference between Default and OnPush strategies?",
      answer: `Change detection (CD) is the process by which Angular walks the component tree, evaluates template bindings, and updates the DOM where values changed. Angular checks components top-down, from root to leaves. The \`Default\` strategy checks a component whenever its ancestors are checked; \`OnPush\` checks it only when it is explicitly marked dirty, which makes large applications dramatically faster.

## The change-detection cycle

Angular maintains a tree of views, each with a change detector. A CD run starts after a trigger: in Zone.js apps, any async work inside the zone; in modern apps, a signal update, a template event handler, an \`AsyncPipe\` emission, a \`markForCheck\` call, or the router. Angular first refreshes the root; each component's detector evaluates its template, compares primitive values and references, and updates only the DOM nodes that changed. Then development mode runs a second verification pass to catch unstable bindings.

## Default versus OnPush

With \`ChangeDetectionStrategy.Default\`, every component is checked on every run, even if none of its inputs changed. The advantage is simple mental model and safety with mutable data; the cost grows with component count.

With \`ChangeDetectionStrategy.OnPush\`, a component is checked only when one of these happens:

1. A signal it reads in its template changed.
2. An input reference changed, including signal inputs.
3. A template event handler in that component fired.
4. An \`AsyncPipe\` bound in its template received a new value.
5. Something called \`markForCheck\` or \`ChangeDetectorRef.detectChanges\`.

OnPush assumes inputs are immutable. Mutating the contents of an input object and passing the same reference leaves the component looking unchanged, while creating a new copy triggers a check.

## ChangeDetectorRef controls

\`ChangeDetectorRef.markForCheck()\` marks the component and its ancestors dirty for the next cycle without running CD synchronously. \`detectChanges()\` runs CD immediately on that view and its children. \`detach()\` removes a view from the tree, and \`reattach()\` brings it back. Detaching is a technique for optimizing off-screen or heavily animated views, but it also stops updates, so it is easy to introduce stale UI. \`checkNoChanges()\` verifies bindings without applying them.

| Aspect | Default | OnPush |
| --- | --- | --- |
| Checked when | Every cycle | Marked dirty or local event |
| Data assumption | Mutable or immutable | Immutable references |
| Performance | More checks | Fewer checks |
| Predictability | High | Requires discipline |
| Signals | Works | Ideal pairing |

## Common pitfalls

- Mutating an input array or object in place and expecting an OnPush child to update.
- Calling \`detectChanges()\` inside \`ngAfterViewInit\` to silence an expression-changed error instead of fixing the data flow.
- Detaching a view and never reattaching it, leaving the UI frozen.
- Using impure pipes or template method calls, which undermine OnPush's benefits.
- Assuming OnPush means "checked only once"; events and signal changes still trigger checks.

## Best practices

Use \`OnPush\` with signals by default, treat inputs as immutable, and let the reactive graph (signals, \`AsyncPipe\`, \`computed\`) decide when a view is dirty. Reach for \`ChangeDetectorRef\` only at integration edges with non-reactive libraries.

## Interview soundbite

**Default checks every component on every cycle; OnPush checks a component only when it is marked dirty by a signal, a new input reference, a local event, or an explicit markForCheck.**`,
      code: `import {
  Component, ChangeDetectionStrategy, signal, computed, ChangeDetectorRef, inject,
} from '@angular/core';

@Component({
  selector: 'app-cart-total',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`
    <p>Items: {{ items().length }}</p>
    <p>Total: {{ total() | currency }}</p>
    <button (click)="add()">Add item</button>
  \`,
})
export class CartTotalComponent {
  private readonly cdr = inject(ChangeDetectorRef);

  readonly items = signal<{ name: string; price: number }[]>([
    { name: 'Book', price: 12 },
  ]);

  // computed marks this OnPush view dirty when items changes.
  readonly total = computed(() =>
    this.items().reduce((sum, item) => sum + item.price, 0),
  );

  add() {
    // Local event handler + new signal value both schedule a check.
    this.items.update((list) => [...list, { name: 'Pen', price: 2 }]);
  }

  // For non-signal state updated by a third-party callback:
  notifyExternalChange() {
    this.cdr.markForCheck(); // mark ancestors dirty; next cycle re-checks
  }
}`,
      codeLanguage: "typescript",
      explanation:
        "OnPush turns change detection into an explicit contract: components are checked when marked dirty by signals, input references, events, or manual marking.",
      followUpQuestions: [
        "Why does mutating an OnPush input's array not trigger a re-render?",
        "What is the difference between markForCheck and detectChanges?",
        "When would detaching a component from change detection be useful?",
        "How do signals change when an OnPush component is marked dirty?",
      ],
    },
    {
      id: "ng-zonejs-zoneless",
      question:
        "What is Zone.js's role in Angular, and how does zoneless change detection work?",
      answer: `Zone.js is a library that patches asynchronous browser APIs so Angular can learn when "something asynchronous happened" and schedule change detection. It made Angular apps ergonomic for years: you change a plain property in a \`setTimeout\` and the view updates. Zoneless Angular removes that patching and relies on explicit notifications such as signals, \`markForCheck\`, and template events to schedule CD.

## How Zone.js drives change detection

Zone.js patches \`setTimeout\`, \`setInterval\`, \`Promise\`, \`XMLHttpRequest\`, \`fetch\`, event listeners, and more. Angular runs application code inside an \`NgZone\`, a special zone. When a task enters and leaves the zone, zone.js notifies Angular; when the zone becomes stable with no pending microtasks or macrotasks, \`ApplicationRef\` runs change detection. That is why an HTTP response, a timer callback, or a button click automatically updates the view.

The zone also underpins \`ng test\` stability and SSR's "wait until stable". \`NgZone.runOutsideAngular()\` lets performance-heavy code escape the zone so it does not trigger CD. \`provideZoneChangeDetection({ eventCoalescing: true, runCoalescing: true })\` coalesces rapid events into fewer cycles.

## The costs of Zone.js

- **Bundle size:** Zone.js adds roughly a dozen kilobytes gzipped to the initial bundle.
- **Runtime overhead:** every async operation is instrumented and tracked.
- **Debugging:** zone-patched stack traces are harder to read.
- **Opacity:** anyone who mutates state triggers CD, so it is hard to know what actually caused a render.
- **Third-party friction:** code that escapes the zone silently fails to update the UI.

## Zoneless Angular

Angular 18 introduced an experimental zoneless provider; Angular 20 exposes \`provideZonelessChangeDetection()\` as a stable provider. With it, you remove Zone.js from the build (usually removing it from \`angular.json\` polyfills) and Angular's scheduler is notified by explicit sources: signal writes, \`markForCheck\`, \`AsyncPipe\`, template event listeners, \`ChangeDetectorRef\`, and router navigation. Updates are batched and scheduled on a microtask, so multiple signal writes in one handler cause a single CD pass.

The important consequence is that plain mutable fields are no longer detected automatically. Code like \`setTimeout(() => this.count++, 1000)\` must use a signal or call \`markForCheck\`. Async work is tracked with \`PendingTasks\` when needed for SSR or testing. Third-party libraries that rely on zone patching must be audited.

| Aspect | Zone.js | Zoneless |
| --- | --- | --- |
| Trigger source | Patched async APIs | Signals, events, explicit marks |
| Bundle size | Larger | Smaller |
| Predictability | Implicit | Explicit |
| Debugging | Patched stacks | Native stacks |
| Mutable fields | Auto-detected | Need signal or markForCheck |
| Status | Default in older apps | Stable provider in v20 |

## Common pitfalls

- Migrating to zoneless while code mutates plain fields in timers or WebSocket callbacks.
- Forgetting \`AsyncPipe\` and \`toSignal\` already handle notifications, so manual marking there is redundant.
- Leaving Zone.js loaded alongside the zoneless provider, which can create confusing hybrid behaviour.
- Assuming zoneless is only performance work; it is also an architectural shift toward explicit state.

## Interview soundbite

**Zone.js patches async APIs to tell Angular when to check the view; zoneless replaces that magic with explicit scheduling driven by signals, events, and change-detector notifications.**`,
      code: `// main.ts — zoneless bootstrap (Angular 20; remove zone.js polyfill)
import { bootstrapApplication } from '@angular/platform-browser';
import { provideZonelessChangeDetection } from '@angular/core';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, {
  providers: [provideZonelessChangeDetection()],
});

// app.component.ts — explicit reactivity
import { Component, signal, ChangeDetectorRef, inject } from '@angular/core';

@Component({
  selector: 'app-clock',
  template: '<p>{{ now() }}</p><p>Plain count: {{ plainCount }}</p>',
})
export class ClockComponent {
  private readonly cdr = inject(ChangeDetectorRef);
  readonly now = signal(new Date());
  plainCount = 0;

  constructor() {
    // Signal write: scheduler is notified automatically.
    setInterval(() => this.now.set(new Date()), 1000);

    // Plain field: not detected; mark explicitly when it changes.
    setInterval(() => {
      this.plainCount++;
      this.cdr.markForCheck();
    }, 5000);
  }
}`,
      codeLanguage: "typescript",
      explanation:
        "Zone.js infers when to run change detection from patched async APIs, while zoneless Angular requires explicit notifications from signals, events, or markForCheck.",
      followUpQuestions: [
        "How does NgZone's onMicrotaskEmpty relate to change detection?",
        "What breaks when you move an app from Zone.js to zoneless?",
        "Why does eventCoalescing reduce the number of change-detection cycles?",
        "When should you run code outside Angular's zone even in a zoneless app?",
      ],
    },
    {
      id: "ng-signals-computed-effect",
      question:
        "How do signal(), computed(), and effect() work together in Angular?",
      answer: `A signal is a reactive container for a value: \`signal(initial)\` returns a getter that reads the value and tracks the consumer. \`computed(fn)\` creates a read-only derived signal that lazily recalculates when its dependencies change, and \`effect(fn)\` schedules a side effect whenever the signals it reads change. Together they replace much of the boilerplate that \`ngOnChanges\`, \`ngDoCheck\`, and manual subscriptions used to require.

## Signals: push and pull

Signals separate notification from computation. When you call \`count.set(1)\` or \`count.update(c => c + 1)\`, the signal marks itself dirty and notifies its dependents, but does not immediately recompute anything. Computed values are pulled lazily when read and memoized by dependency version. This "push notification, pull evaluation" model avoids intermediate glitches: if two signals change in the same handler, a computed that depends on both recalculates once, with both new values. Angular's template rendering and change-detection scheduler also consume signals, so reading a signal in a template marks the view dirty when it changes.

Signals accept an optional \`equal\` comparator so custom types can avoid spurious notifications, which matters for arrays or large objects.

## Computed: derived state

\`const total = computed(() => items().reduce((s, i) => s + i.price * i.qty, 0));\` reads \`items\`, registers the dependency, and caches the result. If \`total()\` is never read, the function never runs. If \`items\` changes but \`total\` is not read, it stays stale and recalculates on the next read. Computed callbacks must be pure: no side effects, no HTTP, no writing other signals.

## Effects: side effects

\`effect(() => { localStorage.setItem('cart', JSON.stringify(items())); })\` runs after creation, then again whenever \`items\` changes, scheduled as part of change detection rather than synchronously inside the signal write. An effect must be created in an injection context (constructor or field initializer) or with an explicit \`injector\`. Cleanup can be registered with \`onCleanup\` or \`DestroyRef\`. Use \`untracked(() => ...)\` to read a signal without subscribing to it, for example when logging an unrelated value.

Effects are for side effects: logging, storage, analytics, integrating non-reactive libraries. They are not for deriving state; that is \`computed\`. Reading a signal in an effect and writing another signal from it creates chains that are harder to reason about and can loop. Modern Angular also offers \`linkedSignal\` for state that resets when a source changes, and \`afterRenderEffect\` for DOM work after render.

| Tool | Purpose | Evaluated |
| --- | --- | --- |
| \`signal()\` | Writable state | On write |
| \`computed()\` | Derived value | Lazily, memoized |
| \`effect()\` | Side effect | Scheduled after changes |

## Common pitfalls

- Using \`effect\` to compute derived state and then \`set\` another signal; use \`computed\`.
- Reading signals asynchronously inside an effect after an \`await\`; tracking stops at the await boundary.
- Creating effects outside an injection context and getting a missing-injector error.
- Mutating the object held in a signal and setting the same reference, which fails equality checks.
- Updating an input signal directly; inputs are read-only, use \`model\` for writable bindings.

## Interview soundbite

**Signals notify, computed pulls and memoizes pure derivations, and effects run scheduled side effects — separate them cleanly and reactivity stops being a source of bugs.**`,
      code: `import { Component, signal, computed, effect, untracked, inject } from '@angular/core';
import { CartStore } from './cart.store';

@Component({
  selector: 'app-cart-summary',
  template: \`
    <p>{{ count() }} items — {{ total() | currency }}</p>
    <button (click)="add('Book', 12)">Add book</button>
  \`,
})
export class CartSummaryComponent {
  private readonly store = inject(CartStore);

  readonly items = signal<{ name: string; price: number }[]>([]);
  readonly count = computed(() => this.items().length);
  readonly total = computed(() =>
    this.items().reduce((sum, item) => sum + item.price, 0),
  );

  constructor() {
    // Side effect: runs once, then whenever items() changes.
    effect((onCleanup) => {
      const snapshot = this.items();
      const label = untracked(() => this.store.name); // read without tracking
      localStorage.setItem('cart', JSON.stringify(snapshot));
      console.log('Saved cart for', label);
      onCleanup(() => console.debug('Previous cart snapshot released'));
    });
  }

  add(name: string, price: number) {
    this.items.update((list) => [...list, { name, price }]);
  }
}`,
      codeLanguage: "typescript",
      explanation:
        "Signals hold state and notify dependents, computed derives memoized values lazily, and effects perform scheduled side effects with cleanup.",
      followUpQuestions: [
        "Why is computed described as lazy and memoized?",
        "What does untracked do and when do you need it?",
        "Why should effects not be used to derive state?",
        "How does linkedSignal differ from computed?",
      ],
    },
    {
      id: "ng-signal-inputs-queries",
      question:
        "How do signal-based inputs and queries work under the hood, and what changes when migrating from decorators?",
      answer: `Signal inputs and queries replace \`@Input()\`, \`@Output()\`, \`@ViewChild()\`, and \`@ContentChild()\` decorators with functions: \`input()\`, \`input.required()\`, \`output()\`, \`model()\`, \`viewChild()\`, \`viewChildren()\`, \`contentChild()\`, and \`contentChildren()\`. Each returns a signal, so inputs and query results participate in \`computed\` and \`effect\` like any other reactive state.

## Inputs as signals

\`input<T>()\` returns an \`InputSignal<T | undefined>\`, \`input.required<T>()\` returns \`InputSignal<T>\`, and \`input(defaultValue, { transform, alias })\` normalizes values or renames the binding. The input is assigned by Angular whenever the parent's bound expression changes, and because it is a signal, any \`computed\` or template binding reading it re-evaluates automatically. Signal inputs are read-only; there is no setter, which enforces one-way flow. Reading a required input before Angular assigns it throws, so read inputs in \`ngOnInit\` or later, or inside lazily evaluated \`computed\` values.

Unlike decorator inputs, signal inputs do not trigger \`ngOnChanges\`. The replacement is derivation: a \`computed\` such as \`const fullName = computed(() => first() + ' ' + last())\`. If an effect is truly needed, it depends on the input signal directly. Signal inputs also work cleanly with inheritance and mixins because each instance gets its own signal, whereas decorator metadata on base classes had subtle inheritance rules.

## Queries as signals

\`viewChild(SomeComponent)\` and \`contentChild('ref')\` return \`Signal<T | undefined>\`; the \`.required\` variants return \`Signal<T>\` and throw if nothing matches. They accept a selector (string ref, component or directive class) and options such as \`read\` and \`descendants\`. \`viewChildren\` and \`contentChildren\` return \`Signal<readonly T[]>\` that updates when children enter or leave the view.

Timing is critical. Content queries are populated before \`ngAfterContentInit\`; view queries before \`ngAfterViewInit\`. Accessing a non-required query before that yields \`undefined\`; accessing a required query throws. The advantage is reactivity: a \`computed\` that reads \`viewChild()\` automatically recomputes when the queried element appears inside an \`@if\`, and an \`effect\` can react to a child component becoming available or being destroyed.

## Migration changes to watch for

| Decorator | Signal equivalent | Behaviour change |
| --- | --- | --- |
| \`@Input()\` | \`input()\` | No \`ngOnChanges\`; read-only signal |
| \`@Output()\` | \`output()\` | \`OutputEmitterRef\`, no \`EventEmitter\` API |
| \`@ViewChild()\` | \`viewChild()\` | Signal, no \`static\` flag |
| \`@ContentChild()\` | \`contentChild()\` | Signal, reactive updates |
| \`@ViewChildren()\` | \`viewChildren()\` | Signal of readonly array |

## Common pitfalls

- Reading \`input.required()\` or \`viewChild.required()\` too early and hitting a runtime "not available" error.
- Expecting \`ngOnChanges\` to fire for signal inputs.
- Using decorator queries and signal queries interchangeably in the same component without consistent timing.
- Forgetting \`descendants: true\` when querying across nested views.
- Assuming \`output()\` can be completed or piped like an observable; convert with \`outputToObservable\` if needed.

## Best practices

Prefer signal APIs in new components, access required queries in \`ngAfterViewInit\` or inside \`afterNextRender\`, and derive everything derivable with \`computed\`. Use the official schematics to migrate decorators, then review each migrated component for removed \`ngOnChanges\` logic.

## Interview soundbite

**Signal inputs and queries turn component boundaries into reactive signals: inputs are read-only values parents assign, queries resolve on a lifecycle schedule and then update reactively.**`,
      code: `import {
  Component, input, computed, viewChild, contentChild, effect, afterNextRender,
} from '@angular/core';
import { PriceChartComponent } from './price-chart.component';
@Component({
  selector: 'app-product-panel',
  template: \`
    <h3>{{ title() }} — {{ formattedPrice() }}</h3>
    <app-price-chart [points]="points()" />
    <ng-content select="[note]" />
  \`,
})
export class ProductPanelComponent {
  // Required signal inputs: parent must bind both.
  readonly title = input.required<string>();
  readonly price = input.required<number>();
  readonly currency = input('USD');
  // Derived from inputs without ngOnChanges.
  readonly formattedPrice = computed(() =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: this.currency() })
      .format(this.price()),
  );
  readonly points = input<number[]>([]);
  // Reactive queries: resolve after the corresponding init phase.
  readonly chart = viewChild.required(PriceChartComponent);
  readonly note = contentChild<HTMLElement>('note');

  constructor() {
    afterNextRender(() => this.chart().animateIn());
    effect(() => {
      const el = this.note();
      if (el) el.classList.add('ready');
    });
  }
}`,
      codeLanguage: "typescript",
      explanation:
        "Signal inputs and queries expose component communication and view access as reactive signals with strict resolution timing, replacing decorator boilerplate.",
      followUpQuestions: [
        "Why do signal inputs not trigger ngOnChanges?",
        "What error do you get if you read viewChild.required() in ngOnInit?",
        "How does a computed value that reads a viewChild signal behave when the child appears?",
        "When do you still need decorator queries?",
      ],
    },
    {
      id: "ng-rxjs-signals-interop",
      question:
        "RxJS vs signals: when do you use each, and how do you interoperate between them?",
      answer: `Signals are for reactive state: a value that changes over time with a current snapshot, synchronous reads, efficient dependency tracking, and glitch-free derivation. RxJS is for asynchronous event streams: debouncing, switching subscriptions, retries, cancellation, WebSockets, and complex composition over time. Angular uses both, and \`@angular/core/rxjs-interop\` provides the bridge: \`toSignal\` and \`toObservable\`.

## Signals for state, observables for events

A signal always has a value and is pulled on demand, which fits component state, derived totals, form models, and template rendering. Observables push values; they can complete, error, or never emit, and operators describe timing and concurrency. HTTP requests, router events, form value changes, and third-party SDKs naturally expose observables. Trying to model a debounced search stream purely with signals leads to hand-rolled timers and race conditions; trying to store UI state in a long-lived \`BehaviorSubject\` causes stale snapshots and manual subscription management.

## Bridging with rxjs-interop

\`toSignal(observable$, { initialValue })\` subscribes to an observable and returns a signal that holds its latest value. Created in an injection context, it automatically unsubscribes when the component or injector is destroyed; otherwise pass \`{ injector }\` or \`{ manualCleanup: true }\`. If the observable is synchronous and emits immediately, use \`{ requireSync: true }\` to get a non-undefined type. If the observable completes without emitting and no initial value is supplied, \`toSignal\` throws.

\`toObservable(signal$)\` goes the other direction, returning an observable that emits whenever the signal changes. Internally it uses an effect, so emissions happen asynchronously relative to the signal write. It accepts \`{ injector }\` when called outside an injection context. Use it when you need an operator pipeline: convert a query signal to an observable, apply \`debounceTime\` and \`switchMap\`, then convert the result back with \`toSignal\`.

\`takeUntilDestroyed()\` handles manual subscriptions, \`resource()\` and \`httpResource()\` combine signals with async loading and cancellation, and \`outputFromObservable\` / \`outputToObservable\` bridge component outputs.

| Need | Choose |
| --- | --- |
| Current value, synchronous derivation | Signal + computed |
| Debounce, switchMap, retry, cancellation | Observable + operators |
| Consume a stream in a template | \`toSignal\` or \`AsyncPipe\` |
| Feed a signal into a stream pipeline | \`toObservable\` |
| Reactive HTTP with loading/error state | \`httpResource\` / \`resource\` |

## Common pitfalls

- Calling \`toSignal\` outside an injection context without passing \`injector\`.
- Assuming \`toObservable\` emits synchronously; the first value arrives through the effect scheduler.
- Subscribing to the same observable twice, once via \`toSignal\` and once manually, duplicating HTTP requests.
- Forgetting to debounce a signal-driven search; every keystroke fires a request.
- Ignoring errors: an observable error rethrows in \`toSignal\` consumers, so handle \`catchError\` in the stream.

## Best practices

Keep data flows one-directional per layer: streams in from forms and services, \`toSignal\` at the state boundary, signals throughout the component, and \`toObservable\` only where you enter an operator pipeline. Prefer \`httpResource\` or \`resource\` for asynchronous loading rather than hand-wiring \`switchMap\` everywhere.

## Interview soundbite

**Signals model state and derived values; RxJS models streams over time; toSignal and toObservable convert at the boundary so each tool handles what it does best.**`,
      code: `import { Component, inject, signal } from '@angular/core';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, switchMap, catchError, of } from 'rxjs';
import { SearchService } from './search.service';
@Component({
  selector: 'app-search',
  template: \`
    <input [value]="query()" (input)="query.set($any($event.target).value)" />
    @if (results().length) {
      @for (r of results(); track r.id) { <li>{{ r.title }}</li> }
    } @else {
      <p>{{ loading() ? 'Searching…' : 'No results' }}</p>
    }
  \`,
})
export class SearchComponent {
  private readonly search = inject(SearchService);

  readonly query = signal('');
  readonly loading = signal(false);

  // Signal -> observable pipeline -> signal.
  private readonly results$ = toObservable(this.query).pipe(
    debounceTime(300),                // wait for typing to pause
    distinctUntilChanged(),
    switchMap((q) => {
      this.loading.set(true);
      return this.search.find(q).pipe(
        catchError(() => of([])),     // recover from HTTP errors
      );
    }),
  );

  readonly results = toSignal(this.results$, { initialValue: [] });
}`,
      codeLanguage: "typescript",
      explanation:
        "Signals handle synchronous reactive state, RxJS handles timed stream composition, and the interop functions convert cleanly between the two worlds.",
      followUpQuestions: [
        "What does toSignal do if the observable completes without emitting?",
        "Why is toObservable's first emission asynchronous?",
        "How does httpResource differ from switchMap plus toSignal?",
        "When is AsyncPipe preferable to toSignal?",
      ],
    },
    {
      id: "ng-expression-changed-error",
      question:
        "What causes ExpressionChangedAfterItHasBeenCheckedError in development, and how do you fix it properly?",
      answer: `\`NG0100: ExpressionChangedAfterItHasBeenCheckedError\` is a development-mode error raised when a template binding has one value during a change-detection pass and a different value during the immediate verification pass. Angular runs change detection once, then runs \`checkNoChanges\` to confirm the tree is stable. If a binding changed in between, data flow was violated, and Angular tells you exactly which binding it was.

## Why the error exists

Angular's guarantee is unidirectional data flow: a component's view is a function of its data, and checking the view should not change that data. In production, the verification pass is skipped, so the error does not appear; the app may silently display stale values for one frame. In development the second pass surfaces the bug early. The classic message reads something like "ExpressionChangedAfterItHasBeenCheckedError: Expression has changed after it was checked. Previous value: 'A'. Current value: 'B'."

## How a change sneaks in during a pass

The usual culprit is a side effect that runs during or right after a component's view is checked, mutating data that is already bound. Typical cases:

- A template binding calls \`Date.now()\`, \`new Date()\`, \`Math.random()\`, or a method that returns a new array or object each call.
- A child component's \`ngAfterViewInit\` or \`ngAfterViewChecked\` updates a parent's property, a shared service field, or its own template-bound state.
- \`ngDoCheck\` changes data that another binding reads.
- A component writes to a service in \`ngAfterViewInit\` and the parent template reads that service directly.
- \`@ViewChild\` resolves in \`ngAfterViewInit\` and the component sets a flag used in its own template.
- Asynchronous data resolves between the check and the verification pass in a Zone.js app.

## Fixes that address the cause

1. **Derive, don't mutate:** use \`computed\` or pure getters for values instead of writing state in lifecycle hooks.
2. **Move initialization earlier:** set flags in \`ngOnInit\` or the constructor when the data is available there.
3. **Defer DOM-dependent work:** put imperative logic in \`afterNextRender\` or schedule a signal update for the next cycle.
4. **Use signals for state changed by children:** a parent reading a shared signal or output is notified through normal scheduling rather than mid-check mutation.
5. **Break the cycle in review:** if a child must tell a parent something, emit an output that the parent handles in its event handler.

| Cause | Fix |
| --- | --- |
| Time or random in template | Compute once or use a signal |
| Parent state set in child hook | Emit output; handle in parent |
| Query-driven flag | Use \`computed\` + signal query, or \`afterNextRender\` |
| Shared service mutated during check | Move mutation to event or effect |

## Pitfalls and why detectChanges is a smell

Calling \`ChangeDetectorRef.detectChanges()\` in \`ngAfterViewInit\` makes the error disappear because it triggers an extra check, but it papers over a data-flow violation. \`markForCheck()\` does not fix a synchronous mid-pass mutation either. \`setTimeout\` hides the symptom by moving the write to a later cycle and is acceptable only for genuinely deferred work; prefer \`afterNextRender\` or signals. Also remember the error is dev-only, so production tests will not catch it.

## Interview soundbite

**ExpressionChangedAfterItHasBeenCheckedError means a binding changed during the pass that checked it, almost always because a lifecycle hook or template expression mutated state; fix the data flow, not the check.**`,
      code: `import {
  Component, signal, computed, afterNextRender, inject, ElementRef,
} from '@angular/core';
import { LayoutService } from './layout.service';

@Component({
  selector: 'app-header',
  template: \`
    <header [class.compact]="compact()" [style.width.px]="width()">
      <span>{{ timestamp() }}</span>
    </header>
  \`,
})
export class HeaderComponent {
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly layout = inject(LayoutService);

  // Signal: updated after render, so no mid-check mutation.
  readonly width = signal(0);
  readonly compact = computed(() => this.width() < 600);

  // Pitfall: binding {{ Date.now() }} would differ on every check.
  // Instead, capture the value once in a signal.
  readonly timestamp = signal(new Date().toISOString());

  constructor() {
    // DOM measurement belongs after render, not inside change detection.
    afterNextRender(() => {
      this.width.set(this.el.nativeElement.getBoundingClientRect().width);
      this.layout.recordWidth(this.width()); // side effect safely deferred
    });
  }
}`,
      codeLanguage: "typescript",
      explanation:
        "The error flags state mutated while a component was being checked; resolve it by deriving values, moving DOM work into afterNextRender, or emitting events instead of writing parent state.",
      followUpQuestions: [
        "Why does the error disappear in production builds?",
        "How does checkNoChanges detect the change?",
        "Why does calling detectChanges in ngAfterViewInit hide the problem?",
        "Which fixes are legitimate and which merely mask poor data flow?",
      ],
    },
  ],
};
