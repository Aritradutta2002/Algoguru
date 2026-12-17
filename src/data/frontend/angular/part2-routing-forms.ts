import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "../types";

export const ngRoutingFormsTopic: InterviewTopic = {
  id: "ng-routing-forms",
  title: "Routing, Guards & Forms",
  icon: "🧭",
  questions: [
    {
      id: "ng-functional-guards-resolvers",
      question:
        "How do functional route guards and resolvers work in modern Angular, and in what order do they execute during navigation?",
      answer: `Functional route guards and resolvers are plain TypeScript functions (typed as \`CanActivateFn\`, \`CanMatchFn\`, \`CanDeactivateFn\`, and \`ResolveFn<T>\`) that run inside Angular's injection context, so they can call \`inject()\` directly without boilerplate classes. During navigation, Angular matches routes, evaluates \`canMatch\`, runs \`canDeactivate\` on the outgoing route, checks \`canActivate\` and \`canActivateChild\` top-down, executes \`resolve\` functions to prefetch route data, and finally activates the target component.

## Injection context without wrapper classes

In older Angular versions, every guard was an \`@Injectable()\` class implementing an interface like \`CanActivate\`. Modern Angular replaces those interfaces with lightweight functions passed directly to route definitions. Because the router invokes each guard and resolver inside the target route's \`EnvironmentInjector\`, calling \`inject(AuthService)\` or \`inject(Router)\` works directly at the top of the function body—provided you call \`inject()\` synchronously before any \`await\` or RxJS callback.

## Guard types and navigation lifecycle

| Hook | Timing | Return values | Primary use case |
| --- | --- | --- | --- |
| \`canMatch\` | Before route selection | \`boolean \| UrlTree \| Observable\` | Feature flags or role-based route branching |
| \`canDeactivate\` | Before leaving current route | \`boolean \| UrlTree \| Observable\` | Unsaved form confirmation prompts |
| \`canActivate\` | Entering matched route | \`boolean \| UrlTree \| Observable\` | Authentication and permission checks |
| \`canActivateChild\` | Entering child routes | \`boolean \| UrlTree \| Observable\` | Shared authorization across sub-routes |
| \`resolve\` | After guards pass, before activation | Data \`T\` or \`Observable<T>\` | Critical data prefetching with \`RedirectCommand\` |

## Why \`canMatch\` beats \`canActivate\` for lazy routes

If a route uses \`loadComponent\` or \`loadChildren\`, \`canActivate\` still downloads the lazy JavaScript bundle before deciding whether the user can view it, whereas \`canMatch\` runs during route matching and skips loading the chunk entirely when it returns \`false\`. Even better, you can define two routes sharing the same \`path: 'dashboard'\` with mutually exclusive \`canMatch\` predicates to render different lazy bundles for admins and standard users without a wrapper component.

## Common pitfalls

- Returning \`false\` instead of a \`UrlTree\` or \`new RedirectCommand(router.parseUrl('/login'))\`, which leaves the user stuck on a blank or unchanged URL.
- Calling \`inject()\` after an \`await\` or inside a \`pipe()\` operator, throwing \`NG0203\` because the synchronous injection context has ended.
- Putting slow, non-critical API calls in a \`resolve\` function, which blocks route transitions and makes navigation feel sluggish when a component skeleton would be faster.
- Forgetting that \`canDeactivate\` receives the component instance, so you should type it via an interface like \`HasUnsavedChanges\` rather than coupling to one class.

## Interview soundbite

**"Functional guards and resolvers drop class boilerplate by running inside the route's injection context with \`inject()\`, with \`canMatch\` gating lazy bundle downloads and \`UrlTree\` or \`RedirectCommand\` handling clean redirects."**`,
      code: `import { inject } from '@angular/core';
import { CanActivateFn, CanMatchFn, RedirectCommand, ResolveFn, Router, Routes } from '@angular/router';
import { catchError, of } from 'rxjs';
import { AuthService } from './auth.service';
import { UserApi, UserProfile } from './user.api';

// Skip downloading lazy chunks unless feature flag + role match
export const adminMatchGuard: CanMatchFn = () => {
  const auth = inject(AuthService);
  return auth.hasRole('admin');
};

// Redirect unauthenticated users via UrlTree / RedirectCommand
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isAuthenticated()) return true;
  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url },
  });
};

export const profileResolver: ResolveFn<UserProfile | null> = (route) => {
  const api = inject(UserApi);
  const router = inject(Router);
  const id = route.paramMap.get('id') ?? '';
  return api.getProfile(id).pipe(
    catchError(() => of(new RedirectCommand(router.parseUrl('/not-found')) as never))
  );
};

export const routes: Routes = [
  {
    path: 'admin',
    canMatch: [adminMatchGuard],
    canActivate: [authGuard],
    loadComponent: () => import('./admin.component').then((m) => m.AdminComponent),
  },
  {
    path: 'users/:id',
    canActivate: [authGuard],
    resolve: { profile: profileResolver },
    loadComponent: () => import('./profile.component').then((m) => m.ProfileComponent),
  },
];`,
      codeLanguage: "typescript",
      explanation:
        "Functional guards and resolvers use inject() in Angular's route injection context, executing in a deterministic order from canMatch through resolve before activating components.",
      followUpQuestions: [
        "Why does calling inject() after an await inside a guard throw NG0203?",
        "When should you prefer canMatch over canActivate on a lazy-loaded route?",
        "How do you bind resolved route data directly to component signal inputs using withComponentInputBinding()?",
      ],
    },
    {
      id: "ng-lazy-loading-preloading",
      question:
        "How do lazy loading, route-level providers, and preloading strategies optimize Angular bundle size and startup?",
      answer: `Lazy loading splits an Angular application into separate JavaScript chunks via \`loadComponent\` or \`loadChildren\` so users only download the code for routes they actually visit. Combined with route-level \`providers\` and \`EnvironmentInjector\` scoping, lazy routes isolate feature services and keep the initial bundle small, while preloading strategies (\`PreloadAllModules\`, \`NoPreloading\`, or custom predictors) download likely next routes in the background after initial render.

## \`loadComponent\` vs \`loadChildren\`

With standalone components, \`loadComponent\` lazy-loads a single leaf component and its static template imports without creating an intermediate routes file or \`NgModule\`. \`loadChildren\` loads a child \`Routes\` array (or legacy \`NgModule\`), making it ideal for multi-page feature areas that share layout shells, route guards, or scoped feature services. Under the hood, Angular CLI emits separate ES module chunks for each dynamic \`import()\` boundary.

## Route-level providers and \`EnvironmentInjector\`

Every route that specifies a \`providers\` array creates a dedicated child \`EnvironmentInjector\`. Services registered there—such as a feature store, analytics context, or specialized HTTP interceptor token—are only instantiated when the user enters that route branch and are shared across all child routes within it. This prevents polluting the root bundle and root injector with heavyweight feature-only singletons.

## Comparing preloading strategies

| Strategy | Behavior | Best fit | Trade-off |
| --- | --- | --- | --- |
| \`NoPreloading\` (default) | Fetches chunk on navigation click | Large apps with many rarely visited admin pages | Brief network wait on first visit |
| \`PreloadAllModules\` | Fetches all lazy routes right after boot | Medium SPAs where users visit most tabs | Wastes mobile bandwidth on unused routes |
| Custom \`PreloadingStrategy\` | Inspects \`route.data['preload']\` or \`navigator.connection\` | Production apps balancing speed and data saver | Requires maintaining route hints |

## Common pitfalls

- Accidentally importing a lazy component statically in another eagerly loaded file (such as a barrel \`index.ts\`), which forces the bundler to merge the chunk back into \`main.js\`.
- Using \`PreloadAllModules\` alongside \`canLoad\`/\`canMatch\` guards without remembering that Angular skips preloading routes guarded by \`canMatch\` or \`canLoad\`.
- Registering feature-only services with \`providedIn: 'root'\` when they pull in large third-party SDKs, rather than scoping them to the lazy route's \`providers\`.
- Skipping \`withComponentInputBinding()\` and manually subscribing to \`ActivatedRoute.params\` everywhere.

## Interview soundbite

**"Use \`loadComponent\` and \`loadChildren\` at route boundaries to split chunks, scope feature services in route \`providers\` so they stay out of \`main.js\`, and apply a selective \`PreloadingStrategy\` instead of blindly preloading every route."**`,
      code: `import { Injectable } from '@angular/core';
import { PreloadingStrategy, Route, Routes, provideRouter, withComponentInputBinding, withPreloading } from '@angular/router';
import { Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SelectivePreloadingStrategy implements PreloadingStrategy {
  preload(route: Route, load: () => Observable<unknown>): Observable<unknown> {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return of(null);
    return route.data?.['preload'] ? load() : of(null);
  }
}

export const routes: Routes = [
  {
    path: 'billing',
    data: { preload: true },
    loadChildren: () => import('./billing/billing.routes').then((m) => m.BILLING_ROUTES),
  },
  {
    path: 'settings',
    loadComponent: () => import('./settings/settings.component').then((m) => m.SettingsComponent),
  },
];

export const routerProvider = provideRouter(
  routes,
  withPreloading(SelectivePreloadingStrategy),
  withComponentInputBinding()
);`,
      codeLanguage: "typescript",
      explanation:
        "Lazy routes split bundle chunks via dynamic import(), route-level providers isolate feature injectors, and custom PreloadingStrategy hooks balance fast navigation with bandwidth.",
      followUpQuestions: [
        "Why can a barrel index.ts file accidentally defeat lazy loading?",
        "How does a route-level providers array differ from component-level providers?",
        "How do @defer blocks in templates complement route-level lazy loading?",
      ],
    },
    {
      id: "ng-reactive-vs-template-forms",
      question:
        "What are the architectural differences between Reactive Forms and Template-driven Forms in Angular, and when should you choose each?",
      answer: `**Reactive Forms** define the form model explicitly in TypeScript using \`FormGroup\`, \`FormControl\`, and \`FormArray\`, delivering synchronous predictability, immutable state transitions, and straightforward unit testing without rendering a DOM. **Template-driven Forms** build the control tree asynchronously from HTML directives like \`ngModel\` and \`ngForm\`, which keeps simple forms concise at the cost of template-coupled validation and async timing subtleties.

## Model ownership and data flow

In Reactive Forms, the TypeScript class owns the source of truth. Calling \`form.controls.email.setValue('a@b.com')\` updates the underlying model immediately and notifies the DOM synchronously through \`FormControlDirective\`. In Template-driven Forms, \`NgModel\` creates \`FormControl\` instances during change detection, meaning \`ngModelChange\` and \`valueChanges\` rely on asynchronous template checks and two-way \`[(ngModel)]\` bindings.

## Architectural comparison

| Dimension | Reactive Forms | Template-driven Forms |
| --- | --- | --- |
| Source of truth | Explicit TS model (\`FormControl\`, \`FormGroup\`) | Directives inside HTML template (\`ngModel\`) |
| Type safety | Strong strict typing via \`NonNullableFormBuilder\` | Weak typing in templates |
| Data flow | Synchronous, explicit updates | Asynchronous via change detection |
| Dynamic fields | Native \`FormArray\` push/remove/reorder | Manual \`*ngFor\`/\`@for\` + unique \`name\` attributes |
| Cross-field validation | Group-level validator functions | Custom directive wrappers |
| Unit testing | Pure TS class testing without \`TestBed\` | Requires \`TestBed\` and \`fixture.whenStable()\` |

## Choosing the right approach in production

Use **Reactive Forms** for multi-step wizards, dynamic arrays (line items, permissions matrices), cross-field validation (password confirmation, date ranges), complex RxJS pipelines (\`debounceTime\` + \`switchMap\` on \`valueChanges\`), or strict TypeScript codebases. Use **Template-driven Forms** for small, static screens such as a login box, newsletter signup, or quick filter bar—and consider Angular's emerging Signal-based form patterns only when targeting the newest experimental APIs.

## Common pitfalls

- Mixing \`formControlName\` and \`[(ngModel)]\` on the same input element (deprecated and throws warnings).
- Forgetting unique \`name\` attributes inside \`@for\` loops in template-driven forms, causing controls to overwrite each other in \`NgForm\`.
- Mutating \`form.value\` directly instead of calling \`patchValue\` or \`setValue\`, which leaves validation state and \`dirty\`/\`touched\` flags stale.
- Reading \`form.value\` when disabled controls are present instead of \`form.getRawValue()\`, missing disabled fields.

## Interview soundbite

**"Reactive Forms put a strictly typed, synchronous form tree in TypeScript for complex dynamic flows and easy testing, whereas Template-driven Forms trade explicit control for quick HTML-first wiring on simple forms."**`,
      code: `import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-invoice-form',
  imports: [ReactiveFormsModule],
  template: \`
    <form [formGroup]="form" (ngSubmit)="submit()">
      <input formControlName="customer" placeholder="Customer name" />
      <button type="button" (click)="addLine()">Add line</button>
      <button type="submit" [disabled]="form.invalid">Save</button>
    </form>
  \`,
})
export class InvoiceFormComponent {
  private fb = inject(NonNullableFormBuilder);

  form = this.fb.group({
    customer: ['', [Validators.required, Validators.minLength(2)]],
    lines: this.fb.array([
      this.fb.group({ sku: ['', Validators.required], qty: [1, Validators.min(1)] }),
    ]),
  });

  addLine() {
    this.form.controls.lines.push(
      this.fb.group({ sku: ['', Validators.required], qty: [1, Validators.min(1)] })
    );
  }

  submit() {
    if (this.form.invalid) return;
    // getRawValue() preserves disabled controls and strict types
    const payload = this.form.getRawValue();
    console.log(payload.customer, payload.lines.length);
  }
}`,
      codeLanguage: "typescript",
      explanation:
        "Reactive Forms provide synchronous, strictly typed TypeScript models ideal for dynamic and tested forms, while Template-driven Forms derive controls asynchronously from template directives.",
      followUpQuestions: [
        "What is the difference between setValue(), patchValue(), and getRawValue()?",
        "Why does Reactive Forms testing avoid fixture.whenStable() compared to Template-driven Forms?",
        "How do you create a custom cross-field validator on a FormGroup?",
      ],
    },
    {
      id: "ng-control-value-accessor",
      question:
        "What is ControlValueAccessor in Angular, and how do you build a reusable custom form control that integrates with Reactive and Template-driven Forms?",
      answer: `\`ControlValueAccessor\` (CVA) is the bridge interface between Angular's Forms API (\`FormControl\`, \`NgModel\`) and a custom UI component or native DOM element. By implementing four methods—\`writeValue\`, \`registerOnChange\`, \`registerOnTouched\`, and \`setDisabledState\`—and registering the component under the \`NG_VALUE_ACCESSOR\` multi-provider token, any custom widget behaves identically to a native \`<input>\` with validation, dirty/touched tracking, and \`disabled\` state.

## The four CVA contract methods

1. **\`writeValue(value)\`**: Angular calls this whenever the parent form initializes or calls \`setValue\`/\`patchValue\`/\`reset\`. Update your component state (ideally a signal) without re-invoking \`onChange\` so you avoid feedback loops.
2. **\`registerOnChange(fn)\`**: Stores the callback Angular uses to receive user-initiated edits. Call \`this.onChange(nextValue)\` only when the user interacts with your widget.
3. **\`registerOnTouched(fn)\`**: Stores the blur/interaction callback. Call \`this.onTouched()\` on blur or selection so \`touched\` validation errors appear at the right moment.
4. **\`setDisabledState(isDisabled)\`**: Keeps your custom widget disabled when \`control.disable()\` or \`disabled\` is toggled on the parent form.

## Avoiding circular DI when combining with \`Validator\`

| Provider token | Purpose | Registration note |
| --- | --- | --- |
| \`NG_VALUE_ACCESSOR\` | Connects UI to value/disabled/touched lifecycle | \`useExisting: forwardRef(() => CustomComponent)\`, \`multi: true\` |
| \`NG_VALIDATORS\` | Adds built-in validation rules from the custom component | Also \`multi: true\`, implement \`validate(control)\` |
| \`NgControl\` injection | Reads parent errors without provider token | Inject \`NgControl\` \`@Self()\` instead of \`NG_VALUE_ACCESSOR\` if manual |

If you inject \`NgControl\` directly in the constructor to render validation errors inside your custom control, **do not** also register \`NG_VALUE_ACCESSOR\` in \`providers\`, or Angular throws a circular dependency error (\`NG0200\`). Instead, assign \`ngControl.valueAccessor = this\` inside the constructor when using the \`NgControl\` pattern.

## Practical walkthrough: form reset, touch, and disabled state

Suppose a parent checkout form binds \`<app-star-rating formControlName="rating" />\`. When the parent runs \`this.form.reset({ rating: 3 })\`, Angular calls \`writeValue(3)\` so the star display updates to \`3\` without emitting a \`valueChanges\` loop or marking the field \`dirty\`. When a user clicks star 4 and tabs away, \`select(4)\` updates the signal, notifies Angular via \`onChange(4)\`, and marks the control \`touched\` via \`onTouched()\` so validation messages can appear. Finally, calling \`this.form.disable()\` triggers \`setDisabledState(true)\`, locking every star button immediately.

## Common pitfalls

- Invoking \`onChange()\` inside \`writeValue()\`, which marks the form \`dirty\` immediately on initial load or programmatic \`patchValue\`.
- Forgetting \`multi: true\` on \`NG_VALUE_ACCESSOR\`, overwriting Angular's built-in accessors.
- Skipping \`setDisabledState()\`, leaving interactive buttons clickable even after \`form.disable()\`.
- Neglecting keyboard accessibility and \`aria-invalid\` / \`aria-describedby\` forwarding on custom controls.

## Interview soundbite

**"\`ControlValueAccessor\` lets any custom component plug cleanly into Angular's \`FormControl\` and \`NgModel\` lifecycle through four callbacks—\`writeValue\`, \`registerOnChange\`, \`registerOnTouched\`, and \`setDisabledState\`—via \`NG_VALUE_ACCESSOR\`."**`,
      code: `import { Component, forwardRef, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-star-rating',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => StarRatingComponent),
      multi: true,
    },
  ],
  template: \`
    <div role="radiogroup" aria-label="Rating" (focusout)="markTouched()">
      @for (star of [1, 2, 3, 4, 5]; track star) {
        <button
          type="button"
          [disabled]="disabled()"
          [attr.aria-checked]="value() === star"
          (click)="select(star)"
        >
          {{ star <= value() ? '★' : '☆' }}
        </button>
      }
    </div>
  \`,
})
export class StarRatingComponent implements ControlValueAccessor {
  value = signal(0);
  disabled = signal(false);

  private onChange: (val: number) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(val: number | null): void {
    this.value.set(val ?? 0); // Never call onChange here
  }

  registerOnChange(fn: (val: number) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  select(rating: number): void {
    if (this.disabled()) return;
    this.value.set(rating);
    this.onChange(rating);
    this.onTouched();
  }

  markTouched(): void {
    this.onTouched();
  }
}`,
      codeLanguage: "typescript",
      explanation:
        "Implementing ControlValueAccessor and providing NG_VALUE_ACCESSOR connects custom UI widgets seamlessly to Angular validation, disabled states, and reactive/template bindings.",
      followUpQuestions: [
        "Why must writeValue() never invoke the registered onChange callback?",
        "How do you avoid circular dependency NG0200 if a custom control wants access to NgControl?",
        "How can signal inputs or model() simplify custom controls when you don't need FormControl compatibility?",
      ],
    },
    {
      id: "ng-typed-forms-validation",
      question:
        "How do Strongly Typed Reactive Forms, NonNullableFormBuilder, and async validators work together in Angular?",
      answer: `Angular's **Typed Reactive Forms** parameterize \`FormControl<T>\`, \`FormGroup<TControls>\`, and \`FormArray<TControl>\` so accessing \`form.controls.email.value\`, calling \`patchValue\`, or subscribing to \`valueChanges\` is type-checked at compile time. \`NonNullableFormBuilder\` ensures \`form.reset()\` restores controls to their initial non-null values instead of \`null\`, while **async validators** run only after all synchronous validators pass and cancel superseded checks cleanly.

## Nullable vs \`NonNullableFormBuilder\`

By default, \`new FormControl('')\` infers \`FormControl<string | null>\` because calling \`control.reset()\` without arguments sets the value back to \`null\`. Using \`NonNullableFormBuilder\` (or \`{ nonNullable: true }\`) infers \`FormControl<string>\` and makes \`reset()\` restore the initial value (\`''\`), eliminating defensive null checks throughout submit handlers and DTO mappers.

## Sync vs async validation pipeline

| Stage | Execution timing | Status transitions | Best practice |
| --- | --- | --- | --- |
| Synchronous validators | Immediately on every value change | \`VALID\` / \`INVALID\` | Check format, required fields, cross-field rules |
| Asynchronous validators | Only if all sync validators pass | \`PENDING\` → \`VALID\` / \`INVALID\` | Check server uniqueness (username, coupon) |
| \`updateOn\` option | \`'change'\` (default), \`'blur'\`, or \`'submit'\` | Delays validation + emissions | Use \`'blur'\` for expensive async checks |

## Debouncing and cancelling async validators

Angular invokes an \`AsyncValidatorFn\` whenever a valid sync state changes and automatically discards stale results if the user types again, but it does **not** debounce network requests on its own. Combining \`updateOn: 'blur'\` or piping \`timer(300).pipe(switchMap(...))\` inside the validator prevents flooding your backend on every keystroke, while \`statusChanges\` lets the UI show a spinner while \`form.pending\` is true.

## Common pitfalls

- Forgetting that \`form.value\` marks disabled controls as optional (\`Partial<...>\`), whereas \`form.getRawValue()\` returns the complete typed shape.
- Running async validators on every keystroke without \`updateOn: 'blur'\` or \`timer()\` + \`switchMap()\`.
- Checking \`form.valid\` without checking \`form.pending\`, allowing users to submit while an async username check is still in flight.
- Putting a synchronous validator and an async validator in the wrong positional array (\`[syncValidators, asyncValidators]\`).

## Interview soundbite

**"Typed Reactive Forms with \`NonNullableFormBuilder\` lock down control shapes and \`reset()\` types at compile time, while async validators execute only after sync rules pass and should be debounced or scoped to \`updateOn: 'blur'\`."**`,
      code: `import { inject } from '@angular/core';
import { AbstractControl, AsyncValidatorFn, NonNullableFormBuilder, ValidationErrors, Validators } from '@angular/forms';
import { catchError, map, of, switchMap, timer } from 'rxjs';
import { AccountApi } from './account.api';

export function uniqueEmailValidator(api: AccountApi): AsyncValidatorFn {
  return (control: AbstractControl<string>) => {
    if (!control.value) return of(null);
    return timer(300).pipe(
      switchMap(() => api.isEmailTaken(control.value)),
      map((taken): ValidationErrors | null => (taken ? { emailTaken: true } : null)),
      catchError(() => of(null))
    );
  };
}

export function createSignupForm() {
  const fb = inject(NonNullableFormBuilder);
  const api = inject(AccountApi);

  return fb.group({
    email: [
      '',
      {
        validators: [Validators.required, Validators.email],
        asyncValidators: [uniqueEmailValidator(api)],
        updateOn: 'blur',
      },
    ],
    plan: ['pro' as 'free' | 'pro'],
  });
}`,
      codeLanguage: "typescript",
      explanation:
        "NonNullableFormBuilder enforces strict non-null form types and initial-value resets, while async validators run post-sync validation and pair naturally with debouncing and updateOn: 'blur'.",
      followUpQuestions: [
        "Why does form.value type disabled controls as optional while getRawValue() keeps them required?",
        "How does Angular handle an async validator when the user edits the input before the previous request finishes?",
        "How do you handle dynamic keys in a typed form using FormRecord?",
      ],
    },
  ],
};

export const ngRoutingFormsMeta: Record<string, FrontendQuestionMeta> = {
  "ng-functional-guards-resolvers": {
    slug: "angular-functional-guards-and-resolvers",
    difficulty: "medium",
    priority: "very-high",
    tags: ["routing", "guards", "resolvers", "inject"],
    relatedQuestionIds: [
      "ng-lazy-loading-preloading",
      "ng-di-injector-hierarchy",
      "ng-http-interceptors",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["Angular 15+", "Angular 17+", "Angular 20"],
  },
  "ng-lazy-loading-preloading": {
    slug: "angular-lazy-loading-and-preloading-strategies",
    difficulty: "medium",
    priority: "high",
    tags: ["routing", "lazy-loading", "preloading", "bundles"],
    relatedQuestionIds: [
      "ng-functional-guards-resolvers",
      "ng-defer-lazy-loading-images",
      "ng-standalone-bootstrap",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-reactive-vs-template-forms": {
    slug: "reactive-forms-vs-template-driven-forms",
    difficulty: "easy",
    priority: "very-high",
    tags: ["forms", "reactive-forms", "template-forms", "validation"],
    relatedQuestionIds: [
      "ng-typed-forms-validation",
      "ng-control-value-accessor",
      "ng-component-io-signals",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-control-value-accessor": {
    slug: "angular-control-value-accessor-custom-controls",
    difficulty: "hard",
    priority: "high",
    tags: ["forms", "control-value-accessor", "custom-controls", "di"],
    relatedQuestionIds: [
      "ng-reactive-vs-template-forms",
      "ng-typed-forms-validation",
      "ng-di-injector-hierarchy",
    ],
    estimatedReadMinutes: 6,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-typed-forms-validation": {
    slug: "typed-reactive-forms-and-async-validators",
    difficulty: "medium",
    priority: "high",
    tags: ["forms", "typescript", "validators", "rxjs"],
    relatedQuestionIds: [
      "ng-reactive-vs-template-forms",
      "ng-control-value-accessor",
      "ng-observables-vs-promises-operators",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["Angular 14+", "Angular 17+", "Angular 20"],
  },
};

export const ngRoutingFormsViz: Record<string, Diagram> = {
  "ng-functional-guards-resolvers": {
    type: "flow",
    title: "Router Navigation Guard & Resolver Pipeline",
    direction: "horizontal",
    data: [
      { label: "1. URL Match & canMatch\nGates route & lazy chunk", color: "primary" },
      { label: "2. canDeactivate\nChecks outgoing unsaved state", color: "warning" },
      { label: "3. canActivate / Child\nTop-down auth & RedirectCommand", color: "info" },
      { label: "4. resolve\nPrefetches critical route data", color: "accent" },
      { label: "5. Activate Component\nBinds params & renders view", color: "success" },
    ],
  },
  "ng-lazy-loading-preloading": {
    type: "layers",
    title: "Chunk Splitting & Preloading Strategy",
    data: [
      {
        label: "Initial main.js — shell, core router, landing route",
        color: "primary",
        children: [
          { label: "loadComponent / loadChildren — dynamic import() split chunks", color: "info" },
          { label: "Route EnvironmentInjector — feature-scoped providers", color: "accent" },
        ],
      },
      {
        label: "PreloadingStrategy — idle background fetch guided by route.data & network state",
        color: "success",
      },
    ],
  },
  "ng-reactive-vs-template-forms": {
    type: "table-visual",
    title: "Reactive vs Template-Driven Form Architecture",
    data: [
      {
        label: "Reactive Forms — Explicit TS Model",
        color: "primary",
        children: [
          { label: "Synchronous FormGroup / FormArray updates" },
          { label: "Strict compile-time typing + unit tests without DOM" },
        ],
      },
      {
        label: "Template-Driven Forms — Directive Tree",
        color: "accent",
        children: [
          { label: "Async NgModel control registration via template" },
          { label: "Concise two-way syntax for small static forms" },
        ],
      },
    ],
  },
  "ng-control-value-accessor": {
    type: "flow",
    title: "ControlValueAccessor Bidirectional Bridge",
    direction: "horizontal",
    data: [
      { label: "FormControl Model\nsetValue / disable / reset", color: "primary" },
      { label: "writeValue & setDisabledState\nPushes state down to widget", color: "info" },
      { label: "Custom UI Component\nSignals + accessible DOM", color: "accent" },
      { label: "onChange & onTouched\nReports user edits & blur up", color: "success" },
    ],
  },
  "ng-typed-forms-validation": {
    type: "flow",
    title: "Sync to Async Validation Pipeline",
    direction: "horizontal",
    data: [
      { label: "User Input\nchange or blur (updateOn)", color: "muted" },
      { label: "Sync Validators\nRequired, regex, cross-field", color: "info" },
      { label: "Gate: Sync Valid?\nSkips server call if invalid", color: "warning" },
      { label: "Async Validator\nPENDING -> switchMap API check", color: "accent" },
      { label: "Final Status\nVALID or INVALID errors", color: "success" },
    ],
  },
};
