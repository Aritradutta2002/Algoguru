import type { InterviewTopic } from "../types";

export const ngComponentsTemplatesTopic: InterviewTopic = {
  id: "ng-components-templates",
  title: "Components, Templates & Lifecycle",
  icon: "🧱",
  questions: [
    {
      id: "ng-component-io-signals",
      question:
        "How do Angular components communicate with @Input/@Output, and how do the signal-based input(), output(), and model() APIs change that?",
      answer: `Components communicate downward through inputs and upward through outputs. The classic API uses \`@Input()\` properties and \`@Output()\` \`EventEmitter\` fields; the signal-based API uses \`input()\`, \`output()\`, and \`model()\`. Both are fully supported and interoperable, but signal APIs give you reactive values, better typing, and no \`ngOnChanges\` boilerplate.

## The classic decorator API

An \`@Input()\` property is assigned by Angular whenever the parent template binds to it. An \`@Output()\` is an \`EventEmitter\` that the child calls with \`emit(value)\`, and the parent listens with \`(eventName)="handler($event)"\`. Inputs can be aliased, marked required, or given a setter when you need to react to changes. \`ngOnChanges\` receives a \`SimpleChanges\` object with previous and current values, but only for decorator inputs and only when the bound value changes by reference.

## The signal-based API

\`input()\` returns a read-only \`InputSignal\`; read it by calling it, as in \`this.userId()\`. \`input.required<T>()\` removes \`undefined\` from the type and throws if the parent does not bind it. \`input(defaultValue, { transform, alias })\` supports coercion and renaming. Because inputs are signals, \`computed\` and \`effect\` automatically track them, so derived state stays in sync without lifecycle hooks.

\`output()\` returns an \`OutputEmitterRef\` with an \`emit\` method. It is not an \`EventEmitter\`, so it does not expose \`next\` or \`complete\`, but it can be subscribed to programmatically. \`model()\` creates a writable signal that also emits an output, enabling two-way binding with \`[(value)]\`. Writing to the model in the child updates the parent's bound expression, which is ideal for form-like components.

## Choosing an API

| Need | Decorator API | Signal API |
| --- | --- | --- |
| Read an input | \`@Input() x\` | \`x = input<T>()\` |
| Required input | \`@Input({ required: true })\` | \`input.required<T>()\` |
| Emit an event | \`@Output() e = new EventEmitter\` | \`e = output<T>()\` |
| Two-way binding | input plus output pair | \`model<T>()\` |
| React to changes | \`ngOnChanges\` | \`computed\` / \`effect\` |
| Type safety | Good | Stronger, inferred |

## Common pitfalls

- Mutating an input object in the child; it breaks the one-way data flow contract and can confuse \`OnPush\`.
- Calling \`input.required()\` before the parent has bound it during construction; read inputs in \`ngOnInit\` or later, not in the constructor.
- Using \`model()\` when a one-way input plus an explicit event would make the data flow clearer.
- Forgetting that output names are case-sensitive and that aliases change the template binding name.
- Assuming signal inputs fire \`ngOnChanges\`; they do not, so migrate that logic to \`computed\` or \`effect\`.

## Best practices

Prefer signal inputs for new components, keep inputs immutable, and expose outputs for every state change the parent may care about. Use \`model()\` sparingly for genuine two-way controls such as custom inputs, and keep presentational components free of service calls so they stay easy to test.

## Interview soundbite

**Inputs flow down, outputs flow up; signal APIs turn inputs into reactive values and replace EventEmitter with typed output and model functions.**`,
      code: `import { Component, input, output, model, computed } from '@angular/core';
@Component({
  selector: 'app-quantity-picker',
  template: \`
    <button type="button" (click)="decrement()">-</button>
    <span>{{ label() }}: {{ value() }}</span>
    <button type="button" (click)="increment()">+</button>
  \`,
})
export class QuantityPickerComponent {
  // Required input; the compiler enforces that parents bind it.
  readonly label = input.required<string>();
  readonly max = input(10);
  // Writable signal with an implicit two-way binding: [(value)]
  readonly value = model(1);

  // Emitted whenever the user changes the quantity.
  readonly changed = output<number>();
  readonly canIncrement = computed(() => this.value() < this.max());

  increment() {
    if (!this.canIncrement()) return;
    this.value.update((v) => v + 1);
    this.changed.emit(this.value());
  }

  decrement() {
    this.value.update((v) => Math.max(0, v - 1));
    this.changed.emit(this.value());
  }
}

// Parent usage:
// <app-quantity-picker label="Seats" [(value)]="seats" (changed)="onSeats($event)" />`,
      codeLanguage: "typescript",
      explanation:
        "Inputs and outputs form a one-way data flow loop, and the signal-based APIs make that loop reactive and strongly typed.",
      followUpQuestions: [
        "Why is mutating an input object considered a violation of one-way data flow?",
        "When does ngOnChanges fire for a decorator input, and why does it not fire for signal inputs?",
        "How would you implement a custom two-way binding before model() existed?",
        "What happens if a required signal input is never bound?",
      ],
    },
    {
      id: "ng-template-control-flow",
      question:
        "How does Angular's built-in template control flow (@if, @for, @switch) work, and why was it introduced?",
      answer: `Angular 17 introduced block syntax directly in templates: \`@if\`, \`@else if\`, \`@else\`, \`@for\`, \`@empty\`, \`@switch\`, \`@case\`, and \`@default\`. These blocks replace the structural directives \`*ngIf\`, \`*ngFor\`, and \`[ngSwitch]\` for most code. They need no imports, produce better type narrowing, and compile to more efficient instructions.

## Why the new syntax exists

The old directives required importing \`CommonModule\` or \`NgIf\`/\`NgFor\`, used microsyntax that many developers found cryptic, and did not narrow types well inside the template. The block syntax is part of the template language itself, so the compiler understands the branches. That enables accurate type narrowing: inside \`@if (user; as u)\`, \`u\` is non-null. It also avoids the structural-directive wrapper comment nodes and is easier for tooling to format and lint.

## The three blocks

\`@if (condition) { ... } @else if (other) { ... } @else { ... }\` conditionally renders content. \`@for (item of items; track item.id) { ... } @empty { ... }\` iterates; \`track\` is required and tells Angular how to identify items across updates. \`@switch (value) { @case ('a') { ... } @default { ... } }\` selects one branch.

The \`@for\` block exposes contextual variables: \`$index\`, \`$first\`, \`$last\`, \`$even\`, \`$odd\`, and \`$count\`. You alias them when nesting. The \`track\` expression is the single most important performance decision: tracking by stable id preserves DOM nodes and component state, while \`track $index\` recreates rows when the list is reordered.

## Comparison with the old directives

| Concern | Structural directives | Built-in blocks |
| --- | --- | --- |
| Imports | \`CommonModule\` or specific directive | None |
| Type narrowing | Limited | Works with \`as\` |
| Else branches | \`ng-template\` references | \`@else\` |
| Empty list | Separate \`*ngIf\` | \`@empty\` |
| Tracking | \`trackBy\` function | \`track\` expression |
| Readability | Microsyntax | Statement-like braces |

A product list renders a loading state, an empty state, and rows. \`@if (loading()) { <spinner /> } @else { @for (p of products(); track p.id) { <row [product]="p" /> } @empty { <p>No products</p> } }\`. When \`products\` changes, Angular reuses rows whose ids match and only creates or destroys the difference. Switching the condition destroys the spinner branch entirely, so no hidden DOM remains. **Nested loops** need explicit aliases, such as \`let rowIndex = $index\`, so the inner loop does not shadow the outer context.

## Common pitfalls

- Omitting \`track\`; the compiler rejects \`@for\` without it.
- Using \`track $index\` for reorderable lists, which causes unnecessary DOM churn.
- Expecting \`@if\` to be a directive you can query with \`@ViewChild\`; it is a compiler block.
- Nesting \`@for\` without aliasing contextual variables, which shadows the outer \`$index\`.
- Mixing old and new syntax in one template without a migration plan; both work, but consistency helps reviews.

## Best practices

Use block syntax for new templates, always track by a stable identifier, keep conditions pure, and migrate with \`ng generate @angular/core:control-flow\` so the mechanical rewrite is consistent.

## Interview soundbite

**Built-in control flow moves conditionals and loops into the template language itself, giving type narrowing, no imports, and mandatory tracking for efficient list updates.**`,
      code: `<!-- product-list.component.html -->
@if (loading()) {
  <app-spinner />
} @else if (error(); as message) {
  <p class="error">{{ message }}</p>
} @else {
  <ul>
    @for (product of products(); track product.id; let i = $index) {
      <li [class.first]="$first">
        {{ i + 1 }}. {{ product.name }} — {{ product.price | currency }}
      </li>
    } @empty {
      <li>No products match your filters.</li>
    }
  </ul>
}

@switch (status()) {
  @case ('draft') { <span class="badge">Draft</span> }
  @case ('published') { <span class="badge">Live</span> }
  @default { <span class="badge">Unknown</span> }
}`,
      codeLanguage: "html",
      explanation:
        "@if, @for, and @switch are compiler-level template blocks that remove import boilerplate, improve type narrowing, and require explicit tracking for lists.",
      followUpQuestions: [
        "Why is track mandatory in @for, and what happens if you track by index?",
        "How do you access $index and other contextual variables in a nested @for?",
        "Can you mix @if with the async pipe and alias the result?",
        "What are the migration steps from *ngIf and *ngFor?",
      ],
    },
    {
      id: "ng-lifecycle-hooks",
      question:
        "What are Angular's component lifecycle hooks, and in what order do they run?",
      answer: `Lifecycle hooks are methods Angular calls at defined moments in a component's life: creation, input changes, content and view initialization, repeated change-detection checks, and destruction. The core order is constructor, \`ngOnChanges\`, \`ngOnInit\`, \`ngDoCheck\`, \`ngAfterContentInit\`, \`ngAfterContentChecked\`, \`ngAfterViewInit\`, \`ngAfterViewChecked\`, and finally \`ngOnDestroy\`.

## The order in detail

1. **Constructor** runs when the class is instantiated. Dependency injection is available, but inputs are not yet set and the template view does not exist.
2. **ngOnChanges** runs before \`ngOnInit\` and again whenever a decorator input changes by reference. It receives \`SimpleChanges\` with previous and current values.
3. **ngOnInit** runs once after the first \`ngOnChanges\`. It is the right place for initialization that depends on inputs.
4. **ngDoCheck** runs on every change-detection pass. It is for custom change detection, not general logic, because it is called very often.
5. **ngAfterContentInit** runs once after projected content is initialized.
6. **ngAfterContentChecked** runs after every check of projected content.
7. **ngAfterViewInit** runs once after the component's own view and child views are initialized. DOM queries are resolved here.
8. **ngAfterViewChecked** runs after every check of the view.
9. **ngOnDestroy** runs once before the component is destroyed; unsubscribe, clear timers, and release resources here.

## Parent and child ordering

For a parent rendering a child, the parent's constructor, \`ngOnInit\`, \`ngDoCheck\`, and \`ngAfterContentInit\` run first. Then the child is created and runs its own hooks through \`ngAfterViewInit\`. Only after the child's view exists does the parent's \`ngAfterViewInit\` run. That is why a parent can query a child component in \`ngAfterViewInit\` but not in \`ngOnInit\`. Destruction runs in the opposite direction: children are destroyed before the parent.

## Hooks versus modern APIs

Signals reduce the need for \`ngOnChanges\` and \`ngDoCheck\`: \`computed\` derives state, \`effect\` reacts to signal changes, and \`afterNextRender\` or \`afterRenderEffect\` handle DOM work after rendering. \`ngOnDestroy\` remains essential, though \`takeUntilDestroyed\` and \`DestroyRef\` often replace manual unsubscription.

| Hook | Frequency | Typical use |
| --- | --- | --- |
| ngOnChanges | Per input change | React to bound values |
| ngOnInit | Once | Fetch or initialize from inputs |
| ngDoCheck | Every CD pass | Custom dirty checking (rare) |
| ngAfterViewInit | Once | DOM and child-component access |
| ngOnDestroy | Once | Cleanup |

## Common pitfalls

- Touching the DOM in \`ngOnInit\`; the view is not rendered yet.
- Assuming \`ngOnChanges\` fires for signal inputs or for mutations inside an object.
- Doing expensive work in \`ngDoCheck\`, which runs constantly.
- Forgetting that \`ngAfterViewInit\` can trigger \`ExpressionChangedAfterItHasBeenCheckedError\` if it changes bound state.
- Leaking subscriptions because cleanup was never implemented.

## Interview soundbite

**Constructor, ngOnChanges, ngOnInit, ngDoCheck, content hooks, view hooks, then ngOnDestroy — with child views initialized before the parent's ngAfterViewInit.**`,
      code: `import {
  Component, Input, OnChanges, OnInit, AfterViewInit, OnDestroy, SimpleChanges,
} from '@angular/core';

@Component({ selector: 'app-profile', template: '<p>{{ name }}</p>' })
export class ProfileComponent implements OnChanges, OnInit, AfterViewInit, OnDestroy {
  @Input({ required: true }) name!: string;

  constructor() {
    // DI is ready; inputs and DOM are not.
    console.log('1 constructor');
  }

  ngOnChanges(changes: SimpleChanges) {
    // Runs before ngOnInit and on every reference change of an input.
    console.log('2 ngOnChanges', changes['name']?.currentValue);
  }

  ngOnInit() {
    // Inputs are available; safe place to start data loading.
    console.log('3 ngOnInit', this.name);
  }

  ngAfterViewInit() {
    // The component's view and child views now exist.
    console.log('4 ngAfterViewInit');
  }

  ngOnDestroy() {
    // Release subscriptions, timers, observers.
    console.log('5 ngOnDestroy');
  }
}`,
      codeLanguage: "typescript",
      explanation:
        "Lifecycle hooks run in a deterministic order, and knowing which resources exist at each point prevents most initialization and DOM timing bugs.",
      followUpQuestions: [
        "Why can't you access a child component in ngOnInit?",
        "What is the difference between ngAfterContentInit and ngAfterViewInit?",
        "When does ngOnChanges not fire even though an input changed?",
        "How do afterNextRender and afterRenderEffect relate to lifecycle hooks?",
      ],
    },
    {
      id: "ng-viewchild-contentchild",
      question:
        "How do ViewChild, ContentChild, and their signal-based query equivalents work?",
      answer: `Queries let a component read from its template or from projected content. \`@ViewChild\` and \`@ViewChildren\` search the component's own template; \`@ContentChild\` and \`@ContentChildren\` search content projected into the component. Modern Angular adds \`viewChild()\`, \`viewChildren()\`, \`contentChild()\`, and \`contentChildren()\`, which return signals instead of one-time properties.

## What each query sees

A view query looks at elements and components declared in the component's own template, including inside embedded views created by \`@if\` or \`@for\`. A content query looks at nodes the parent placed between the component's tags and that the component projects with \`ng-content\`. Content children exist before view children: the parent creates the projected content, then the child component's view is initialized.

## Timing and the static option

Decorator view queries resolve before \`ngAfterViewInit\`; content queries resolve before \`ngAfterContentInit\`. A query inside a structural block is dynamic and may be \`undefined\` until that block renders. \`{ static: true }\` on a decorator query resolves before \`ngOnInit\`, but only when the element is not inside a conditional or loop. Signal queries have no \`static\` option and are read as functions; accessing a required query before it resolves throws.

**The read option.** By default a query returns the component instance for a component element, or an \`ElementRef\` for a plain element. \`{ read: ElementRef }\` forces the DOM wrapper, \`{ read: ViewContainerRef }\` gives an insertion point, and \`{ read: SomeToken }\` reads a directive or provider. This matters when an element hosts both a component and a directive.

## Signal queries in practice

\`viewChild(ChildComponent)\` returns \`Signal<ChildComponent | undefined>\`. \`viewChild.required(ChildComponent)\` returns a non-undefined signal that throws if the query never matches. Because the result is a signal, \`computed\` and \`effect\` react when the queried node appears or disappears, which is exactly what dynamic lists need. \`viewChildren\` returns a signal of a read-only array and updates when children are added or removed.

| API | Scope | Result |
| --- | --- | --- |
| \`@ViewChild\` | Own template | Property, set before view init |
| \`@ContentChild\` | Projected content | Property, set before content init |
| \`viewChild()\` | Own template | Signal, reactive |
| \`contentChildren()\` | Projected content | Signal of array |

## Common pitfalls

- Reading a view query in \`ngOnInit\`; it is not resolved yet.
- Querying an element inside \`@if\` without handling \`undefined\`.
- Using \`ElementRef.nativeElement\` directly in SSR, where there is no DOM.
- Forgetting \`descendants: true\` when a decorator query should include nested elements.
- Mutating queried children during change detection, which can trigger expression-changed errors.

## Best practices

Prefer signal queries for new code, keep DOM manipulation behind renderer APIs, and use \`afterNextRender\` for imperative work that needs a painted layout. Query the smallest surface you need rather than reaching deep into a child's internals.

## Interview soundbite

**View queries search a component's own template, content queries search what was projected into it, and signal queries make both reactive.**`,
      code: `import {
  Component, ElementRef, viewChild, contentChild, afterNextRender,
} from '@angular/core';
import { ChildPanelComponent } from './child-panel.component';

@Component({
  selector: 'app-dashboard',
  template: \`
    <section #host class="dashboard">
      <app-child-panel />
    </section>
    <ng-content select="[actions]" />
  \`,
})
export class DashboardComponent {
  // Own template: resolved after view init, reactive to @if/@for changes.
  readonly panel = viewChild.required(ChildPanelComponent);
  readonly host = viewChild.required<ElementRef<HTMLElement>>('host');

  // Projected content: the parent decides what lands here.
  readonly actions = contentChild('actions');

  constructor() {
    afterNextRender(() => {
      // DOM exists and has been rendered; measure safely.
      this.host().nativeElement.classList.add('ready');
      this.panel().refresh();
    });
  }
}`,
      codeLanguage: "typescript",
      explanation:
        "View queries read the component's own template, content queries read projected nodes, and signal queries expose both reactively with clear resolution timing.",
      followUpQuestions: [
        "Why is a view query undefined in ngOnInit but available in ngAfterViewInit?",
        "When would you use read: ViewContainerRef on a query?",
        "How do signal queries behave when the queried element is inside an @if block?",
        "What is the difference between contentChildren and viewChildren for a tabs component?",
      ],
    },
    {
      id: "ng-content-projection",
      question:
        "How does content projection with ng-content work, and when would you use multiple slots?",
      answer: `Content projection lets a parent pass markup into a child component, and the child decides where that markup appears using \`<ng-content>\`. It is Angular's version of slots: the child owns the layout, while the parent owns the projected content and its bindings.

## The mechanics

When a parent writes \`<app-card><h2>Title</h2></app-card>\`, the \`h2\` is created in the parent's view, not the child's. The child template contains \`<ng-content>\`, and Angular projects the parent's nodes into that outlet at render time. Because the content belongs to the parent's view, its bindings evaluate against the parent component's context, not the child's. The child cannot bind data into \`ng-content\` itself; it can only position the slot.

## Multiple slots and selectors

A child can declare several outlets with a CSS selector: \`<ng-content select="[card-title]">\`, \`<ng-content select=".card-body">\`, and a catch-all \`<ng-content>\`. The selector matches elements, attributes, classes, or component selectors in the projected markup. Unmatched nodes go to the default slot, so a catch-all is useful for optional content. If nothing is projected, fallback content inside the outlet renders, which Angular 18+ supports directly.

\`ngProjectAs\` solves a subtle problem: when a parent wraps content in \`<ng-container ngProjectAs="[card-title]">\`, the wrapper is not rendered but the selector still matches. This lets you project a group of nodes into a named slot without adding an extra DOM element.

## Why projection instead of inputs

Passing rich markup through inputs is awkward and unsafe. Projection keeps the parent in control of structure and accessibility, while the child controls the frame, spacing, and behaviour. A modal, card, tabs, or table component can accept arbitrary content without knowing its shape.

| Approach | Best for |
| --- | --- |
| Inputs | Data and configuration |
| Projection | Arbitrary markup and layout |
| Templates (\`ng-template\`) | Deferred or repeated content |
| Content queries | Reading projected components |

## Common pitfalls

- Trying to bind a child property on \`ng-content\`; the element is a projection outlet, not a component.
- Assuming projected content uses the child's context; it uses the parent's.
- Forgetting that \`select\` is a CSS selector, so \`select="title"\` matches a \`<title>\` element, not an attribute.
- Querying projected content in \`ngAfterViewInit\` instead of \`ngAfterContentInit\`.
- Adding wrapper divs that break flex or grid layouts; use \`ng-container\` with \`ngProjectAs\`.

## Best practices

Name slots by role, document the expected selectors, provide sensible fallback content, and keep projected content free of assumptions about the child's internal DOM. For dynamic or repeated content, combine projection with \`ng-template\` and \`ngTemplateOutlet\` rather than passing raw strings.

## Interview soundbite

**ng-content is a projection outlet: the parent owns the projected nodes and their bindings, while the child owns where and how they are displayed.**`,
      code: `<!-- card.component.html -->
<article class="card">
  <header class="card__header">
    <!-- Named slot with fallback content -->
    <ng-content select="[card-title]">
      <h2>Untitled</h2>
    </ng-content>
  </header>

  <div class="card__body">
    <ng-content select=".card-body" />
  </div>

  <footer class="card__footer">
    <!-- Default slot catches everything unmatched -->
    <ng-content />
  </footer>
</article>

<!-- parent.component.html -->
<app-card>
  <h2 card-title>Revenue</h2>
  <p class="card-body">Total revenue for Q3.</p>
  <button type="button">View report</button>
</app-card>`,
      codeLanguage: "html",
      explanation:
        "ng-content projects parent-owned markup into child-defined slots, with selectors and fallbacks controlling what appears where.",
      followUpQuestions: [
        "Which component's context is used to evaluate bindings inside projected content?",
        "How does ngProjectAs help when projecting wrapper elements?",
        "Why would you query projected content in ngAfterContentInit rather than ngAfterViewInit?",
        "How do ng-template and ngTemplateOutlet differ from ng-content?",
      ],
    },
    {
      id: "ng-pipes-pure-impure",
      question:
        "What is the difference between pure and impure pipes, and how do you write a custom pipe?",
      answer: `A pipe transforms a value inside a template using the \`|\` operator. Pipes are pure by default: Angular calls \`transform\` only when the input value changes, where "changes" means a new primitive value or a new object reference. An impure pipe runs on every change-detection cycle, which is powerful but expensive.

## Pure pipes

Pure pipes are memoized by Angular's change detector. Given the same input reference, the pipe is not re-executed. This makes them cheap and predictable, and it is why the built-in \`CurrencyPipe\`, \`DatePipe\`, and \`UpperCasePipe\` are pure. The catch is reference semantics: if you push into an array and pass the same array to a pure pipe, the pipe does not run and the view looks stale.

**Impure pipes.** Marking a pipe \`pure: false\` makes it run on every CD pass, so it sees mutations. The \`AsyncPipe\` is impure because it must subscribe and check for new emissions. Impure pipes are appropriate for genuinely time-varying or subscription-based transforms, but they can destroy performance in large lists and make change detection unpredictable. A signal or a \`computed\` is usually a better answer for derived state.

## Writing a custom pipe

A pipe is a class decorated with \`@Pipe({ name, standalone: true, pure: true })\` implementing \`transform(value, ...args)\`. In standalone components, import the pipe directly. Keep \`transform\` pure and fast: no HTTP calls, no DOM access, no mutation of the input. If a pipe needs dependencies, inject them in the constructor or with \`inject()\`, and remember that a pure pipe instance is shared per binding.

## Comparison

| Aspect | Pure | Impure |
| --- | --- | --- |
| Runs | Input reference/value changes | Every CD cycle |
| Performance | Good | Potentially poor |
| Sees array mutation | No | Yes |
| Typical use | Formatting | AsyncPipe, live data |
| Recommended | Default | Rare, justified |

## Common pitfalls

- Mutating an array and expecting a pure pipe to update; replace the array or use a signal.
- Using an impure pipe for expensive formatting in a long list.
- Calling methods in templates instead of pipes or computed values, which re-runs on every check.
- Forgetting to import a standalone pipe into the component's \`imports\`.
- Injecting a service into a pipe that is used before the injector is ready, or creating stateful pipes that leak between usages.

## Best practices

Prefer pure pipes, make them standalone, and keep them deterministic. For derived data that depends on multiple signals, use \`computed\` instead of a pipe. For async streams, \`AsyncPipe\` or \`toSignal\` both handle subscription cleanup; do not subscribe manually in a pipe.

## Interview soundbite

**Pure pipes run only when their input changes by value or reference; impure pipes run every change-detection cycle and should be reserved for subscription-style work like AsyncPipe.**`,
      code: `import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'truncate',
  standalone: true, // import directly into a standalone component
  pure: true,       // default; runs only when the input changes
})
export class TruncatePipe implements PipeTransform {
  transform(value: string | null | undefined, limit = 40, suffix = '…'): string {
    if (!value) return '';
    return value.length <= limit ? value : value.slice(0, limit).trimEnd() + suffix;
  }
}

// Template usage:
// {{ description | truncate:60 }}
// {{ title | truncate:20:'...' }}

// For mutable arrays, replace the reference instead of relying on an impure pipe:
// this.items = [...this.items, newItem];
// or expose a computed signal: readonly visible = computed(() => this.items().slice(0, 5));`,
      codeLanguage: "typescript",
      explanation:
        "Pure pipes are the safe default, and custom pipes should stay deterministic while derived reactive state moves to computed signals.",
      followUpQuestions: [
        "Why does a pure pipe not see changes when you push to an array?",
        "How does AsyncPipe manage subscription cleanup?",
        "When would an impure pipe be justified over a signal?",
        "What happens if a custom pipe is not imported by a standalone component?",
      ],
    },
  ],
};
