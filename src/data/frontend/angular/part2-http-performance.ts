import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "../types";

export const ngHttpPerformanceTopic: InterviewTopic = {
  id: "ng-http-performance",
  title: "HTTP, Hydration & Production Performance",
  icon: "🚀",
  questions: [
    {
      id: "ng-http-interceptors",
      question:
        "How do functional HTTP interceptors work in Angular, and how do you handle auth token refresh without race conditions?",
      answer: `Functional HTTP interceptors (\`HttpInterceptorFn\`) are middleware functions registered via \`provideHttpClient(withInterceptors([...]))\` that wrap every outgoing \`HttpRequest\` and incoming \`HttpEvent\`. Because \`HttpRequest\` is immutable, interceptors clone requests to attach headers such as \`Authorization\`, then transform, log, retry, or catch errors on the \`next(req)\` Observable stream. To refresh expired tokens safely when multiple concurrent requests fail with \`401\`, coordinate a single shared refresh Observable using a \`BehaviorSubject\` or \`shareReplay\`.

## Request/response chain and immutability

Interceptors run in the exact order listed inside \`withInterceptors([authInterceptor, retryInterceptor, errorInterceptor])\` for outgoing requests, and unwind in reverse order for responses. Mutating a request directly is disallowed because a request may be retried or replayed; \`req.clone({ setHeaders: ... })\` creates a fresh immutable copy safely. Use \`HttpContext\` tokens to opt specific requests out of auth headers or loading spinners cleanly without fragile custom headers.

## Preventing concurrent 401 refresh storms

If three dashboard API calls fire in parallel when an access token expires, all three return \`401 Unauthorized\`. Naive interceptors fire three separate \`/refresh\` calls—often triggering server-side refresh-token reuse detection and logging the user out. Instead:

1. Check an \`isRefreshing\` flag.
2. If not refreshing, set \`isRefreshing = true\`, reset a \`refreshDone$\` subject to \`null\`, call \`auth.refreshToken()\`, emit the new token, and queue retries.
3. If already refreshing, filter \`refreshDone$\` until a non-null token arrives, \`take(1)\`, and retry the cloned request with \`switchMap\`.

## Practical walkthrough and \`HttpContext\` opt-outs

Suppose your interceptor pipeline is \`withInterceptors([authInterceptor, retryInterceptor, loggingInterceptor])\`. Every \`HttpClient.get('/api/orders')\` enters \`authInterceptor\` first, clones the request with \`Authorization: Bearer ...\`, passes through \`retryInterceptor\`, and emits in \`loggingInterceptor\`. On the response path, errors bubble backward—so \`loggingInterceptor\` logs first, \`retryInterceptor\` retries transient \`503\` errors, and \`authInterceptor\` handles \`401\` refresh only if retries didn't resolve it. For public endpoints like \`/login\` or CDN assets, pass \`context: new HttpContext().set(SKIP_AUTH, true)\` on the request so \`authInterceptor\` skips attaching tokens cleanly without parsing URL strings.

## Common pitfalls

- Retrying a \`401\` from the \`/refresh\` endpoint itself, causing an infinite loop; exclude auth URLs or inspect an \`HttpContext\` skip token.
- Sending mutable state or forgetting \`finalize(() => isRefreshing = false)\`, leaving future requests deadlocked after a failed refresh.
- Mixing class-based \`HTTP_INTERCEPTORS\` without \`withInterceptorsFromDi()\` when migrating standalone apps.

## Interview soundbite

**"Functional \`HttpInterceptorFn\` middleware clones immutable requests along an ordered RxJS pipeline, and a shared refresh gate ensures parallel \`401\` responses trigger only one token refresh before replaying queued calls."**`,
      code: `import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { BehaviorSubject, catchError, filter, finalize, switchMap, take, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const SKIP_AUTH = new HttpContextToken<boolean>(() => false);

let isRefreshing = false;
const refreshedToken$ = new BehaviorSubject<string | null>(null);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.context.get(SKIP_AUTH)) return next(req);

  const auth = inject(AuthService);
  const token = auth.accessToken();
  const authedReq = token
    ? req.clone({ setHeaders: { Authorization: \`Bearer \${token}\` } })
    : req;

  return next(authedReq).pipe(
    catchError((err: unknown) => {
      if (!(err instanceof HttpErrorResponse) || err.status !== 401) {
        return throwError(() => err);
      }
      if (isRefreshing) {
        return refreshedToken$.pipe(
          filter((t): t is string => t !== null),
          take(1),
          switchMap((newToken) =>
            next(req.clone({ setHeaders: { Authorization: \`Bearer \${newToken}\` } }))
          )
        );
      }

      isRefreshing = true;
      refreshedToken$.next(null);
      return auth.refreshAccessToken().pipe(
        switchMap((newToken) => {
          refreshedToken$.next(newToken);
          return next(req.clone({ setHeaders: { Authorization: \`Bearer \${newToken}\` } }));
        }),
        finalize(() => {
          isRefreshing = false;
        })
      );
    })
  );
};`,
      codeLanguage: "typescript",
      explanation:
        "Functional HttpInterceptorFn chains clone immutable requests and coordinate concurrent 401 token refreshes through a single shared subject so parallel requests wait and replay cleanly.",
      followUpQuestions: [
        "How does HttpContext improve interceptor opt-outs compared to custom HTTP headers?",
        "What happens if you forget finalize() around an in-flight token refresh flag?",
        "How do functional interceptors work with withFetch() and SSR transfer cache?",
      ],
    },
    {
      id: "ng-defer-lazy-loading-images",
      question:
        "How do @defer template blocks and NgOptimizedImage improve Core Web Vitals and initial load performance in Angular?",
      answer: `Angular's \`@defer\` control-flow block lets you lazy-load heavy components, directives, and pipes right inside a template—splitting them into separate JavaScript chunks without creating a route—and render them only when a trigger fires (such as \`on viewport\`, \`on interaction\`, or \`on idle\`). Paired with \`NgOptimizedImage\` (\`ngSrc\`), which automates \`fetchpriority="high"\`, responsive \`srcset\`, lazy loading below the fold, and LCP dimension enforcement, both features directly improve **LCP**, **INP**, and **CLS**.

## How \`@defer\` works under the hood

At compile time, Angular identifies every standalone component referenced exclusively inside a \`@defer\` block and transforms its import into a dynamic \`import()\`. Until the trigger condition is met, the main bundle neither downloads nor instantiates that sub-tree. You can declare \`@placeholder\` (initial lightweight UI), \`@loading (minimum 300ms; after 100ms)\` (preventing spinner flashes), and \`@error\` (resilient fallback) alongside \`prefetch on idle\` to warm the chunk before the user scrolls.

## Trigger & image optimization cheatsheet

| Feature | Option | Performance impact |
| --- | --- | --- |
| \`@defer (on viewport)\` | Loads chunk when placeholder enters screen | Cuts initial JS parse & hydration cost |
| \`@defer (on interaction)\` | Loads on click/keydown (e.g. rich editor) | Protects INP on initial page load |
| \`@defer (prefetch on idle)\` | Downloads JS on idle, renders on trigger | Zero click delay without blocking boot |
| \`ngSrc\` + \`priority\` | Sets \`fetchpriority="high"\` & preload hint | Directly accelerates LCP hero image |
| \`ngSrc\` + \`width\`/\`height\` | Enforces intrinsic aspect ratio | Eliminates CLS layout shifts |

## Common pitfalls

- Referencing a deferred standalone component statically elsewhere in the same file's TypeScript code (e.g., \`viewChild(HeavyChart)\`), which forces the compiler to bundle it eagerly.
- Omitting \`minimum\` / \`after\` thresholds on \`@loading\`, causing distracting 1-frame loading flicker on fast connections.
- Putting \`priority\` on multiple below-the-fold images instead of strictly the LCP element, diluting browser preload bandwidth.
- Omitting explicit \`width\` and \`height\` (or \`fill\`) on \`NgOptimizedImage\`, which triggers runtime warnings and risks layout shifts.

## Interview soundbite

**"\`@defer\` moves heavy template subtrees into chunked dynamic imports with declarative triggers and prefetching, while \`NgOptimizedImage\` enforces dimensions, \`srcset\`, and \`priority\` preloading for LCP and CLS."**`,
      code: `import { Component } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { AnalyticsChartComponent } from './analytics-chart.component';

@Component({
  selector: 'app-dashboard-hero',
  imports: [NgOptimizedImage, AnalyticsChartComponent],
  template: \`
    <img
      ngSrc="/images/hero-banner.webp"
      width="1200"
      height="630"
      priority
      alt="Quarterly performance overview"
    />

    @defer (on viewport; prefetch on idle) {
      <app-analytics-chart />
    } @placeholder (minimum 200ms) {
      <div class="h-64 rounded-xl bg-muted">Scroll to view analytics</div>
    } @loading (after 100ms; minimum 300ms) {
      <div class="h-64 animate-pulse">Loading chart...</div>
    } @error {
      <p>Could not load analytics chart.</p>
    }
  \`,
})
export class DashboardHeroComponent {}`,
      codeLanguage: "typescript",
      explanation:
        "@defer enables component-level lazy chunk splitting inside templates, while NgOptimizedImage enforces LCP priority hints, responsive srcsets, and CLS-safe dimensions.",
      followUpQuestions: [
        "What causes a component inside @defer to accidentally stay in the main bundle?",
        "How does @defer interact with Angular SSR and incremental hydration?",
        "Why does NgOptimizedImage warn if you mark too many images with priority?",
      ],
    },
    {
      id: "ng-ssr-hydration-event-replay",
      question:
        "How do Angular SSR, non-destructive hydration, TransferState, and Event Replay work together?",
      answer: `In Angular SSR, the server renders HTML for immediate first paint and sends it to the browser along with serialized HTTP responses in **TransferState**. With **non-destructive hydration** (\`provideClientHydration()\`), Angular attaches listeners and component state directly onto the existing server-rendered DOM nodes instead of tearing down and rebuilding them. Adding **\`withEventReplay()\`** records early user clicks or inputs made before JavaScript finishes booting and replays them once hydration completes.

## From flicker-filled reload to seamless hydration

Older Universal apps rendered HTML on the server, then wiped the DOM container when the client bootstrapped—causing visible screen flashes, lost focus, and extra HTTP requests. Modern Angular hydration skips re-creating DOM elements by walking the serialized hydration annotations embedded in the HTML comments and reusing existing nodes. Meanwhile, \`HttpClient\` automatically caches server \`GET\` responses inside \`TransferState\` so the client reads them synchronously instead of hitting your API twice.

## Hydration building blocks

| Capability | API | What it solves |
| --- | --- | --- |
| Non-destructive hydration | \`provideClientHydration()\` | Eliminates DOM flicker & lowers CLS |
| Early click capture | \`withEventReplay()\` | Prevents lost user clicks before JS loads |
| Incremental hydration | \`withIncrementalHydration()\` + \`@defer (hydrate on ...)\` | Reduces client JS & improves INP |
| API deduplication | Built-in \`HttpClient\` TransferState | Prevents duplicate client fetches on boot |
| Browser-only guard | \`afterNextRender\` / \`isPlatformBrowser\` | Avoids \`window\` / \`document\` SSR crashes |

## Avoiding SSR hydration mismatches

Hydration relies on the server and client producing identical initial DOM trees. Reading \`window.innerWidth\`, \`localStorage\`, \`Date.now()\`, or random IDs directly during component construction or template rendering causes structural mismatches (triggering Angular's fallback destructive re-render). Put DOM-only reads inside \`afterNextRender()\` and inject \`PLATFORM_ID\` with \`isPlatformBrowser()\` when branching on browser APIs.

## Common pitfalls

- Accessing \`document\`, \`window\`, or \`localStorage\` inside \`ngOnInit\` without \`isPlatformBrowser\` or \`afterNextRender\`.
- Using \`ngSkipHydration\` across large parent containers instead of fixing a small third-party DOM widget mismatch.
- Mutating the DOM directly with third-party jQuery/chart libraries before hydration completes.

## Interview soundbite

**"Non-destructive hydration reuses server-rendered DOM nodes, \`TransferState\` avoids duplicate HTTP calls, and \`withEventReplay()\` buffers early clicks until the client bundle finishes hydrating."**`,
      code: `import { Component, afterNextRender, inject, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { provideClientHydration, withEventReplay, withIncrementalHydration } from '@angular/platform-browser';

// app.config.ts
export const hydrationProviders = [
  provideClientHydration(withEventReplay(), withIncrementalHydration()),
];

@Component({
  selector: 'app-viewport-badge',
  template: \`<span>Viewport width: {{ width() ?? 'SSR' }}</span>\`,
})
export class ViewportBadgeComponent {
  private platformId = inject(PLATFORM_ID);
  width = signal<number | null>(null);

  constructor() {
    // Runs strictly in the browser after initial render/hydration
    afterNextRender(() => {
      if (isPlatformBrowser(this.platformId)) {
        this.width.set(window.innerWidth);
      }
    });
  }
}`,
      codeLanguage: "typescript",
      explanation:
        "Angular hydration attaches event listeners to server HTML without DOM destruction, deduplicates APIs with TransferState, and replays early user events via withEventReplay().",
      followUpQuestions: [
        "What happens if a third-party library alters server-rendered DOM before Angular hydrates?",
        "How does afterNextRender differ from ngAfterViewInit in an SSR application?",
        "How does incremental hydration on @defer blocks improve INP?",
      ],
    },
    {
      id: "ng-error-handling-global",
      question:
        "How do you design centralized error handling in Angular across ErrorHandler, HTTP interceptors, RxJS streams, and router navigation errors?",
      answer: `Production Angular apps separate errors by layer: an **\`HttpInterceptorFn\`** normalizes API failures, transient retries, and \`401\`/\`403\`/\`5xx\` handling; **RxJS \`catchError\`** keeps live streams alive inside components and stores; **\`withNavigationErrorHandler\`** catches failed lazy chunks or broken routes; and a global **\`ErrorHandler\`** captures uncaught exceptions for telemetry (Sentry/OpenTelemetry) and user-friendly recovery UI.

## Separating transport errors from runtime crashes

| Error layer | Mechanism | Responsibility |
| --- | --- | --- |
| HTTP transport | \`HttpInterceptorFn\` + \`retry\` | Map status codes, refresh auth, emit notifications |
| Feature stream | \`catchError\` inside \`switchMap\` | Preserve outer event streams (search, clicks) |
| Router failure | \`withNavigationErrorHandler\` | Recover from chunk-load errors after deployments |
| Uncaught runtime | Custom \`ErrorHandler\` | Report stack traces + show fallback toast/banner |

## Keeping outer RxJS streams alive

A classic Angular bug occurs when \`catchError\` is placed on the outer \`input$.pipe(switchMap(...), catchError(...))\` instead of inside the inner HTTP Observable. Because RxJS terminates a stream once an unhandled error reaches the outer pipeline, placing \`catchError\` on the outer pipe unsubscribes the search input permanently after the first failed request. Always catch errors inside \`switchMap\` so the outer stream survives.

## Handling chunk-load failures and zoneless errors

When you deploy a new Angular build, users with open tabs may hold stale \`index.html\` referencing deleted lazy chunk hashes. Catching \`ChunkLoadError\` inside \`withNavigationErrorHandler\` lets you prompt or reload cleanly once—guarding with a \`sessionStorage\` timestamp so a genuinely broken route cannot trigger an infinite reload loop. In zoneless Angular apps (where Zone.js no longer intercepts unhandled \`Promise\` rejections or \`window.onerror\`), register \`provideBrowserGlobalErrorListeners()\` in \`app.config.ts\` so uncaught async errors still route cleanly into your custom \`ErrorHandler\`.

## Common pitfalls

- Swallowing errors silently inside \`catchError(() => EMPTY)\` without surfacing user feedback or logging telemetry.
- Throwing inside a custom \`ErrorHandler\` itself, creating recursive error loops.
- Placing \`catchError\` outside \`switchMap\` on interactive event streams, killing future clicks or keystrokes.

## Interview soundbite

**"Layer Angular error handling across \`HttpInterceptorFn\` for API status/retries, inner \`catchError\` so interactive streams never die, \`withNavigationErrorHandler\` for stale deploy chunks, and a custom \`ErrorHandler\` for telemetry."**`,
      code: `import { ErrorHandler, Injectable, inject } from '@angular/core';
import { provideRouter, withNavigationErrorHandler } from '@angular/router';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  handleError(error: unknown): void {
    const normalized = error instanceof Error ? error : new Error(String(error));
    // Forward to telemetry without re-throwing synchronously
    console.error('[Telemetry]', normalized.message, normalized.stack);
  }
}

export const routerWithErrorHandling = provideRouter(
  [],
  withNavigationErrorHandler((navError) => {
    const msg = String((navError.error as Error | undefined)?.message ?? '');
    if (msg.includes('ChunkLoadError') || msg.includes('Failed to fetch dynamically imported module')) {
      window.location.reload();
    }
  })
);

export const errorHandlerProvider = {
  provide: ErrorHandler,
  useClass: GlobalErrorHandler,
};`,
      codeLanguage: "typescript",
      explanation:
        "Layered error handling keeps RxJS streams alive with inner catchError, catches API/deploy failures in interceptors and navigation handlers, and centralizes telemetry in ErrorHandler.",
      followUpQuestions: [
        "Why does placing catchError outside switchMap break a live search input after one failed API call?",
        "How does provideBrowserGlobalErrorListeners() help in zoneless Angular applications?",
        "How do you prevent infinite reload loops when handling ChunkLoadError?",
      ],
    },
    {
      id: "ng-testing-components-services",
      question:
        "How do you structure fast, reliable unit and integration tests for Angular standalone components, signals, and HTTP services?",
      answer: `Effective Angular testing separates pure logic from DOM integration: test services and signal stores directly (or with \`TestBed.inject\` + \`provideHttpClientTesting()\`), test standalone components by importing the component directly in \`TestBed.configureTestingModule({ imports: [...] })\` with mocked child boundaries or providers, and flush signals cleanly using \`fixture.detectChanges()\` or \`TestBed.flushEffects()\`.

## Testing standalone components and signals

Standalone components remove the old friction of mirroring huge \`NgModule\` declarations in every spec file. Import the component under test directly, provide fake services or \`provideRouter([])\`, and drive inputs via \`fixture.componentRef.setInput('userId', '42')\` (which triggers signal \`input()\` updates and \`OnPush\` checks accurately, unlike mutating instance fields). When testing \`effect()\`, call \`TestBed.flushEffects()\` or \`fixture.detectChanges()\` so scheduled effects execute deterministically.

## Testing tools by layer

| Target | Recommended setup | Key API |
| --- | --- | --- |
| HTTP services | \`provideHttpClient()\` + \`provideHttpClientTesting()\` | \`HttpTestingController.expectOne()\` + \`.flush()\` |
| Standalone component | \`TestBed\` importing component + fake providers | \`fixture.componentRef.setInput()\` + \`detectChanges()\` |
| Async / timers / RxJS | RxJS \`TestScheduler\` or fake timers | \`expectObservable()\` / \`vi.useFakeTimers()\` |
| Complex UI contracts | Angular CDK \`ComponentHarness\` | Resilience against DOM markup refactors |

## Practical testing walkthrough: signals, components, and harnesses

For a signal-based \`UserCardComponent\` taking \`userId = input.required<string>()\`, configure \`TestBed\` with \`imports: [UserCardComponent]\` and a lightweight fake \`UsersApiService\` returning a controlled signal or \`of(mockUser)\`. Call \`fixture.componentRef.setInput('userId', '42')\` followed by \`fixture.detectChanges()\`, which updates the signal input, marks \`OnPush\` views dirty, and runs template bindings synchronously. To test debounced search or RxJS retries without slow wall-clock delays, drive virtual time with \`vi.useFakeTimers()\` or RxJS \`TestScheduler\`. For shared design-system controls such as dialogs, datepickers, or select menus, expose an Angular CDK \`ComponentHarness\` so feature tests interact via semantic actions like \`await select.open()\` rather than brittle CSS class selectors.

## Common pitfalls

- Assigning directly to component properties instead of \`fixture.componentRef.setInput()\`, which bypasses \`OnPush\` marking and signal \`input()\` hooks.
- Leaving unmatched HTTP requests open without calling \`httpMock.verify()\` in \`afterEach\`.
- Testing private implementation methods instead of visible DOM state, ARIA attributes, and emitted outputs.
- Pulling real backend/storage services into unit specs instead of faking injected interfaces.

## Interview soundbite

**"Import standalone components directly in \`TestBed\`, drive signal inputs with \`fixture.componentRef.setInput()\`, verify HTTP contracts via \`HttpTestingController\`, and assert user-observable DOM and output behavior."**`,
      code: `import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { UsersApiService } from './users-api.service';

describe('UsersApiService', () => {
  let service: UsersApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(UsersApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify(); // Ensures no unexpected or dangling requests
  });

  it('fetches user profile by id', () => {
    let result: { id: string; name: string } | undefined;
    service.getUser('42').subscribe((user) => (result = user));

    const req = httpMock.expectOne('/api/users/42');
    expect(req.request.method).toBe('GET');
    req.flush({ id: '42', name: 'Ada' });

    expect(result).toEqual({ id: '42', name: 'Ada' });
  });
});`,
      codeLanguage: "typescript",
      explanation:
        "Modern Angular testing imports standalone components directly, sets signal inputs via componentRef.setInput(), flushes effects deterministically, and asserts HTTP calls via HttpTestingController.",
      followUpQuestions: [
        "Why is fixture.componentRef.setInput() preferred over direct property assignment for OnPush and signal inputs?",
        "What does HttpTestingController.verify() catch in afterEach?",
        "When is Angular CDK ComponentHarness worth the extra setup?",
      ],
    },
  ],
};

export const ngHttpPerformanceMeta: Record<string, FrontendQuestionMeta> = {
  "ng-http-interceptors": {
    slug: "angular-http-interceptors-token-refresh",
    difficulty: "medium",
    priority: "very-high",
    tags: ["http", "interceptors", "rxjs", "authentication"],
    relatedQuestionIds: [
      "ng-observables-vs-promises-operators",
      "ng-error-handling-global",
      "ng-functional-guards-resolvers",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["Angular 15+", "Angular 17+", "Angular 20"],
  },
  "ng-defer-lazy-loading-images": {
    slug: "angular-defer-blocks-and-ngoptimizedimage",
    difficulty: "medium",
    priority: "high",
    tags: ["performance", "defer", "images", "core-web-vitals"],
    relatedQuestionIds: [
      "ng-lazy-loading-preloading",
      "ng-ssr-hydration-event-replay",
      "ng-change-detection-strategies",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-ssr-hydration-event-replay": {
    slug: "angular-ssr-hydration-and-event-replay",
    difficulty: "hard",
    priority: "high",
    tags: ["ssr", "hydration", "transferstate", "performance"],
    relatedQuestionIds: [
      "ng-defer-lazy-loading-images",
      "ng-zonejs-zoneless",
      "ng-http-interceptors",
    ],
    estimatedReadMinutes: 6,
    frontendVersions: ["Angular 17+", "Angular 19", "Angular 20"],
  },
  "ng-error-handling-global": {
    slug: "centralized-error-handling-in-angular",
    difficulty: "medium",
    priority: "high",
    tags: ["error-handling", "interceptors", "rxjs", "routing"],
    relatedQuestionIds: [
      "ng-http-interceptors",
      "ng-observables-vs-promises-operators",
      "ng-functional-guards-resolvers",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
  "ng-testing-components-services": {
    slug: "testing-angular-standalone-components-signals-http",
    difficulty: "medium",
    priority: "high",
    tags: ["testing", "testbed", "signals", "http"],
    relatedQuestionIds: [
      "ng-standalone-bootstrap",
      "ng-signals-computed-effect",
      "ng-http-interceptors",
    ],
    estimatedReadMinutes: 5,
    frontendVersions: ["Angular 17+", "Angular 20"],
  },
};

export const ngHttpPerformanceViz: Record<string, Diagram> = {
  "ng-http-interceptors": {
    type: "flow",
    title: "Concurrent 401 Refresh Gate in HttpInterceptorFn",
    direction: "horizontal",
    data: [
      { label: "Parallel Requests\nReq A, B, C return 401", color: "warning" },
      { label: "First 401 Lock\nisRefreshing = true", color: "primary" },
      { label: "Queued Requests\nWait on refreshedToken$", color: "info" },
      { label: "Single /refresh\nEmits new access token", color: "accent" },
      { label: "Replay Cloned Reqs\nAll succeed + finalize()", color: "success" },
    ],
  },
  "ng-defer-lazy-loading-images": {
    type: "layers",
    title: "Template Defer & LCP Image Optimization",
    data: [
      {
        label: "Above the Fold — Eager HTML + ngSrc priority preload",
        color: "primary",
        children: [
          { label: "fetchpriority='high' + explicit width/height", color: "success" },
        ],
      },
      {
        label: "Below the Fold — @defer (on viewport; prefetch on idle)",
        color: "info",
        children: [
          { label: "@placeholder -> @loading -> lazy chunk hydrated on trigger", color: "accent" },
        ],
      },
    ],
  },
  "ng-ssr-hydration-event-replay": {
    type: "flow",
    title: "SSR to Non-Destructive Hydration & Event Replay",
    direction: "horizontal",
    data: [
      { label: "1. Server Render\nHTML + TransferState JSON", color: "primary" },
      { label: "2. Early Paint\nEvent Replay buffers clicks", color: "info" },
      { label: "3. Hydration\nReuses existing DOM nodes", color: "accent" },
      { label: "4. Interactive\nReplays buffered events", color: "success" },
    ],
  },
  "ng-error-handling-global": {
    type: "table-visual",
    title: "Layered Angular Error Boundaries",
    data: [
      {
        label: "HTTP Interceptor",
        color: "primary",
        children: [
          { label: "Status normalization, retries, 401 token refresh" },
        ],
      },
      {
        label: "Inner RxJS catchError",
        color: "info",
        children: [
          { label: "Protects outer switchMap streams from terminating" },
        ],
      },
      {
        label: "Router & Global ErrorHandler",
        color: "accent",
        children: [
          { label: "Recovers ChunkLoadError + ships uncaught exceptions to telemetry" },
        ],
      },
    ],
  },
  "ng-testing-components-services": {
    type: "layers",
    title: "Angular Test Isolation Layers",
    data: [
      {
        label: "HTTP Layer — provideHttpClientTesting() + HttpTestingController.verify()",
        color: "info",
      },
      {
        label: "Component Layer — Standalone import + componentRef.setInput() + flushEffects()",
        color: "primary",
      },
      {
        label: "Contract Layer — Assert visible DOM, ARIA state & output emissions",
        color: "success",
      },
    ],
  },
};
