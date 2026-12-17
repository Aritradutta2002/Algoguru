import type { InterviewTopic } from "../types";

export const ngFundamentalsTopic: InterviewTopic = {
  id: "ng-fundamentals",
  title: "Angular Fundamentals & Architecture",
  icon: "🅰️",
  questions: [
    {
      id: "ng-what-is-angular",
      question: "What is Angular, and how is its architecture organized?",
      answer: `Angular is a TypeScript-first application framework for building large, long-lived single-page applications. It ships an opinionated, integrated stack: a component and directive model with HTML templates, dependency injection, routing, forms, HTTP, a CLI, and a compiler that turns templates into efficient rendering instructions. The mental model is a tree of components, each with its own template and change detector, backed by a parallel tree of injectors.

## A component tree plus injectors

Every Angular app is a tree of components rooted at a bootstrapped component. Each component owns a template, styles, a lifecycle, and a change detector. Directives attach behaviour to elements; pipes transform values inside templates. Services are ordinary classes resolved through dependency injection, and injectors form a parallel hierarchy: an \`EnvironmentInjector\` at the root and an \`ElementInjector\` per component or directive, with resolution walking upward. That is why \`providedIn: 'root'\` yields a singleton while a component-level \`providers\` array yields a scoped instance.

## How a page boots and renders

\`main.ts\` calls \`bootstrapApplication(AppComponent, { providers: [...] })\`. Angular creates the root injector, instantiates the root component, compiles its template (AOT at build time in real applications), and renders it into the host element. Rendering is not virtual-DOM diffing: Ivy instructions create DOM nodes once, then update bindings in place during change detection. The router swaps routed components into a \`router-outlet\`, and lazy routes load additional JavaScript chunks on demand.

## The platform is broader than the browser

The same component model targets browsers, servers (SSR and hydration), static prerendering, and native mobile integrations. \`@angular/platform-browser\` supplies the renderer; \`@angular/platform-server\` supplies server rendering. Keeping platform concerns behind renderer abstractions is a core architectural decision, not an afterthought.

## Trade-offs you should name

- **Batteries included:** router, forms, HTTP, DI, testing, and CLI are first-party, so teams make fewer foundational decisions.
- **Opinionated:** there is more framework to learn than with a view library, and templates are a separate language with their own syntax and tooling.
- **Strong typing end to end:** template type checking catches misspelled properties and bad argument types at build time.
- **Heavier baseline:** the framework runtime and RxJS add bundle weight compared with minimal libraries.
- **Explicit structure:** modules or standalone boundaries, DI scopes, and lifecycle rules make large codebases predictable but demand discipline.

## Common pitfalls

- Treating Angular as "just a view library" and ignoring DI scoping, which produces accidental singletons and shared mutable state.
- Putting business logic in templates or lifecycle hooks instead of services.
- Assuming change detection diffs a virtual DOM; mutating objects in place can defeat \`OnPush\`.
- Forgetting that a root-provided service is tree-shaken only when nothing injects it.

## Interview soundbite

**Angular is an opinionated, TypeScript-first framework built around a component tree, hierarchical dependency injection, and a compiler that turns templates into incremental DOM instructions.**`,
      code: `// main.ts — the composition root of a modern Angular app
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes),          // router services + directives
    provideHttpClient(withFetch()), // HttpClient with the Fetch backend
  ],
}).catch((err) => console.error('Bootstrap failed', err));

// app.component.ts — the root of the component tree
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet], // standalone component: no NgModule needed
  template: '<router-outlet />',
})
export class AppComponent {}`,
      codeLanguage: "typescript",
      explanation:
        "Angular's architecture is a component tree rendered by Ivy, served by a hierarchical injector, and composed at startup through bootstrapApplication.",
      followUpQuestions: [
        "What is the difference between an EnvironmentInjector and an ElementInjector?",
        "How does Ivy's incremental DOM differ from a virtual DOM?",
        "Where would you put application-wide configuration in a standalone app?",
        "Why is tree-shaking important for providedIn: 'root' services?",
      ],
    },
    {
      id: "ng-standalone-bootstrap",
      question:
        "How do standalone components and bootstrapApplication work, and how does an app start without an NgModule?",
      answer: `A standalone component declares its own compilation dependencies in its \`imports\` array instead of being declared by an NgModule. \`bootstrapApplication\` starts the app directly from a root standalone component, passing application-wide providers as a second argument. Since Angular 19 standalone is the default for generated components, and Angular 20 continues that direction, so new applications rarely contain a root NgModule at all.

## What "standalone" actually changes

The component compiler needs a scope: the set of directives, components, and pipes visible inside a template. With NgModules that scope came from \`declarations\` and \`exports\`. With standalone components the scope is the component's own \`imports\` array, so dependencies are explicit and local. A standalone component can import another standalone component, a standalone directive or pipe, or an entire NgModule (its exported surface becomes visible). An NgModule can also import standalone components, which is the migration bridge for existing code.

## Bootstrapping step by step

1. \`main.ts\` calls \`bootstrapApplication(AppComponent, { providers })\`.
2. Angular creates the application's \`EnvironmentInjector\` from those providers.
3. The root component is instantiated and its template compiled with its own \`imports\` scope.
4. Router, HTTP, and other functional providers are configured with \`provideRouter\`, \`provideHttpClient\`, and friends.
5. Routes lazy-load feature areas with \`loadComponent\` or \`loadChildren\`.

Functional providers are just functions returning provider arrays, which makes configuration composable. A common pattern is an \`app.config.ts\` exporting an \`ApplicationConfig\` object that both the browser bootstrap and tests reuse.

## Why the shift matters

- **Locality of reasoning:** you can read one component file and see everything its template can use.
- **Better tree-shaking:** unused imports are not pulled in through a shared module.
- **Simpler lazy loading:** \`loadComponent\` loads a single component chunk without a module wrapper.
- **Testability:** a standalone component can be imported directly into a test without assembling a testing module.
- **Fewer circular imports:** shared NgModules often became dumping grounds that created cycles.

## Common pitfalls

- Forgetting to add \`RouterOutlet\` or \`FormsModule\` to the standalone component's \`imports\`; the template fails to compile with an unknown element or binding.
- Adding \`standalone: true\` in Angular 19+ is redundant, but setting \`standalone: false\` without an NgModule declaration is an error.
- Calling \`bootstrapApplication\` more than once, which creates multiple Angular applications on the page.
- Mixing \`platformBrowserDynamic().bootstrapModule\` with standalone bootstrapping in the same app.
- Putting every provider in \`main.ts\` instead of feature-level route providers, which bloats the initial bundle.

## Interview soundbite

**Standalone components move the compilation scope from the NgModule into the component itself, and bootstrapApplication replaces the root module with an explicit provider list plus a root component.**`,
      code: `// main.ts — explicit application composition
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';

bootstrapApplication(AppComponent, {
  providers: [provideRouter(routes), provideHttpClient()],
});

// app.component.ts — the root standalone component
import { Component } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { CounterComponent } from './counter.component';

@Component({
  selector: 'app-root',
  // Angular 19+ defaults standalone to true, so the flag is optional.
  imports: [RouterOutlet, RouterLink, CounterComponent],
  template: \`
    <nav><a routerLink="/">Home</a></nav>
    <app-counter />
    <router-outlet />
  \`,
})
export class AppComponent {}`,
      codeLanguage: "typescript",
      explanation:
        "Standalone components make each component's template dependencies explicit, and bootstrapApplication composes the application from a root component plus functional providers.",
      followUpQuestions: [
        "How do you migrate an existing NgModule-based app to standalone components?",
        "What does loadComponent do differently from loadChildren?",
        "How do you share providers between a standalone app and its tests?",
        "Can a standalone component import an NgModule, and why would you?",
      ],
    },
    {
      id: "ng-modules-vs-standalone",
      question:
        "NgModules versus standalone components: what are the differences, and when would you still use an NgModule?",
      answer: `NgModules are Angular's original compilation and organization unit: a class decorated with \`@NgModule\` that groups declarations, imports, exports, and providers. Standalone components replace that grouping with per-component \`imports\`, making dependencies explicit at the point of use. Modern Angular treats standalone as the default, but NgModules remain fully supported for interoperability, older libraries, and teams that value a single feature-level barrel.

## The mechanics compared

An NgModule has five meaningful fields. \`declarations\` lists components, directives, and pipes owned by that module. \`imports\` pulls in other modules whose exported declarations become visible. \`exports\` re-exports declarations or modules so consumers can use them. \`providers\` registers services in the module injector (or root when bootstrapped eagerly). \`bootstrap\` names the root component for module-based bootstrapping.

A standalone component instead has an \`imports\` array on the component itself. It does not appear in any \`declarations\` list. Pipes and directives are imported directly, and \`CommonModule\` is no longer needed as a blanket import because you can import \`DatePipe\`, \`NgClass\`, or \`NgStyle\` individually. Lazy loading shifts from \`loadChildren: () => import('./feature.module').then(m => m.FeatureModule)\` to \`loadComponent: () => import('./feature.component').then(c => c.FeatureComponent)\`.

## Where NgModules still earn their place

- **Third-party libraries** that only publish an NgModule; a standalone component simply imports it.
- **Large legacy codebases** mid-migration, where a module boundary limits the blast radius.
- **Shared configuration modules** that use \`ModuleWithProviders\` and static \`forRoot()\`/\`forChild()\` patterns.
- **Teams that prefer a feature barrel** listing every public building block in one file.

## Trade-off table

| Concern | NgModule | Standalone |
| --- | --- | --- |
| Dependency scope | Module-level, implicit to consumers | Component-level, explicit |
| Boilerplate | Module plus declarations | Only the component file |
| Tree-shaking | Weaker for shared modules | Stronger, per import |
| Lazy loading | \`loadChildren\` module | \`loadComponent\` or route-level \`loadChildren\` |
| Migration | Baseline | Interoperable with modules |

## Common pitfalls

- Adding a standalone component to \`declarations\`; Angular throws because it must be imported instead.
- Importing a module but expecting its non-exported declarations to be visible.
- Using \`CommonModule\` everywhere out of habit, which hides what a template actually uses.
- Declaring the same component in two modules, which creates two component definitions and confusing DI behaviour.
- Assuming standalone means "no architecture"; feature folders and route-level providers still matter.

## Best practices

Keep standalone components as the default for new code. Import only the directives and pipes a template needs. Use NgModules at library or feature boundaries when they add clarity, and migrate incrementally with the official standalone schematic rather than a risky big-bang rewrite. Route-level \`providers\` are the modern replacement for many feature modules' \`providers\` arrays.

## Interview soundbite

**NgModules group compilation scope at the module level; standalone components move that scope into the component, trading a little repetition for explicit dependencies and better tree-shaking.**`,
      code: `// feature.routes.ts — lazy-loading a standalone component
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'orders',
    // One chunk, no NgModule wrapper required.
    loadComponent: () =>
      import('./orders/orders-page.component').then((m) => m.OrdersPageComponent),
    // Feature-scoped services live with the route, not in a module.
    providers: [OrdersStore],
  },
];

// orders-page.component.ts
import { Component } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';

@Component({
  selector: 'app-orders-page',
  imports: [CurrencyPipe, DatePipe], // only what the template uses
  templateUrl: './orders-page.component.html',
})
export class OrdersPageComponent {
  readonly orders = inject(OrdersStore).orders;
}`,
      codeLanguage: "typescript",
      explanation:
        "NgModules still work and interoperate, but standalone components are the default because their dependencies and lazy-loading boundaries are explicit.",
      followUpQuestions: [
        "What happens if you declare a standalone component in an NgModule?",
        "How does a standalone component consume a library that only ships an NgModule?",
        "When would route-level providers be better than module-level providers?",
        "What does ModuleWithProviders still solve today?",
      ],
    },
    {
      id: "ng-decorators-metadata",
      question:
        "What are decorators in Angular, and how does the framework use metadata?",
      answer: `Decorators are TypeScript functions applied to classes, properties, parameters, or methods to attach metadata. Angular's compiler reads that metadata and generates static definitions: component and directive definitions, pipe definitions, injectable factories, and dependency-injection tokens. In other words, decorators are the authoring surface; the compiler output is what actually runs.

## Class decorators define Angular building blocks

\`@Component\` marks a class as a component and carries the selector, template, styles, imports, and change-detection strategy. \`@Directive\` does the same for attribute or structural directives. \`@Pipe\` declares a template transformer. \`@Injectable\` makes a class available to the injector and records \`providedIn\` scope. \`@NgModule\` describes a module's declarations and imports. Each decorator is a function call that receives the class plus a metadata object; the Angular compiler then emits an \`ɵcmp\`, \`ɵdir\`, \`ɵpipe\`, or \`ɵprov\` definition.

## Property and parameter decorators wire inputs, outputs, and DI

\`@Input\`, \`@Output\`, \`@ViewChild\`, \`@ContentChild\`, \`@HostBinding\`, and \`@HostListener\` decorate members. \`@Inject\`, \`@Optional\`, \`@Self\`, and \`@Host\` decorate constructor parameters to control resolution. Modern code increasingly replaces these with function APIs: \`input()\`, \`output()\`, \`viewChild()\`, and \`inject()\`. The function forms participate in the reactive graph and avoid some inheritance edge cases, while the decorator forms remain fully supported.

## Compile-time, not runtime reflection

Angular does not rely on runtime reflection in AOT builds. The compiler statically analyzes decorator metadata and emits definitions ahead of time, which is why AOT works under strict Content Security Policy without \`eval\`. JIT mode ships the compiler to the browser and evaluates templates at runtime. TypeScript's \`emitDecoratorMetadata\` is not what powers Angular DI; Angular's own compiler handles that, and modern apps do not need to enable it.

**Inheritance and metadata.** Decorators are not inherited the way methods are. A subclass of a component does not automatically become a component, and inputs declared on a base class need either the decorator on the base class plus Angular's metadata inheritance rules or the signal-based \`input()\` API, which composes more predictably. This is a frequent source of confusing template errors.

## Trade-offs

- **Decorators:** concise, familiar, work with every Angular version, and integrate with the CLI and language service.
- **Function APIs:** explicit types, composable, reactive, and easier to use in base classes and mixins.
- **Both:** fully interoperable in the same component, so migration can be incremental.

## Common pitfalls

- Expecting a decorator to run as runtime validation; it mainly feeds the compiler.
- Forgetting parentheses on a decorator factory such as \`@Injectable()\` versus \`@Injectable\`.
- Declaring an \`@Input()\` on a private field and wondering why the template cannot bind it.
- Assuming \`@Injectable({ providedIn: 'root' }\` guarantees a single instance when a component also lists the service in \`providers\`.

## Interview soundbite

**Angular decorators attach metadata that the compiler turns into static definitions; they are a compile-time authoring mechanism, not runtime reflection.**`,
      code: `import { Component, Input, Output, EventEmitter, Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

// Class decorator + metadata consumed by the Angular compiler.
@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  getUser(id: string) {
    return this.http.get<User>('/api/users/' + id);
  }
}

@Component({
  selector: 'app-user-badge',
  template: '<span [class.admin]="isAdmin">{{ name }}</span>',
})
export class UserBadgeComponent {
  // Property decorators expose bindings to the template.
  @Input({ required: true }) name!: string;
  @Input() isAdmin = false;

  // Output decorator exposes an event binding.
  @Output() selected = new EventEmitter<string>();

  select() {
    this.selected.emit(this.name);
  }
}`,
      codeLanguage: "typescript",
      explanation:
        "Decorators are metadata authoring tools whose output the Angular compiler converts into static definitions used by DI and rendering.",
      followUpQuestions: [
        "What is the difference between a class decorator and a property decorator in Angular?",
        "Why does Angular not need emitDecoratorMetadata for dependency injection?",
        "How do signal APIs such as input() and viewChild() replace decorators?",
        "What problems arise when a base class declares @Input()?",
      ],
    },
    {
      id: "ng-cli-aot-jit",
      question:
        "How does the Angular CLI workspace work, and what is the difference between AOT and JIT compilation?",
      answer: `The Angular CLI is the build and development toolchain. A workspace is defined by \`angular.json\`, which lists projects (applications and libraries), their source roots, and build targets. The CLI wraps the Angular compiler, a bundler, a dev server, and generators for components, services, guards, and tests. Since Angular 17 the default application builder is esbuild-based, with a Vite-powered dev server, replacing the older webpack pipeline for most projects.

## What lives in the workspace

\`angular.json\` contains projects, each with an \`architect\` section defining targets such as \`build\`, \`serve\`, and \`test\`. Each target names a builder and options: entry points, assets, styles, budgets, output paths, and configurations like \`production\`. \`tsconfig.json\` files layer strictness and path mappings. \`ng generate\` scaffolds code, \`ng serve\` runs the dev server with HMR, \`ng build\` produces bundles, and \`ng test\` runs the configured test runner.

## AOT versus JIT

**AOT (ahead-of-time)** compiles templates during the build. The compiler analyzes bindings, emits component definitions, type-checks templates, and strips the runtime compiler. Benefits include earlier error detection, smaller bundles, faster startup, and compatibility with a strict Content Security Policy because no \`eval\` is needed. AOT is the default for production builds and, in modern Angular, the normal development experience too.

**JIT (just-in-time)** compiles templates in the browser at runtime. It requires \`@angular/compiler\` in the bundle and uses \`platformBrowserDynamic().bootstrapModule\` in the classic module-based setup. JIT is useful for dynamic template scenarios, REPL-style tools, and some testing setups, but it costs startup time and bundle size and complicates CSP.

| Aspect | AOT | JIT |
| --- | --- | --- |
| Compilation | Build time | Browser runtime |
| Template type checking | Full, fails the build | Limited, runtime errors |
| Bundle size | Smaller | Larger, includes compiler |
| Startup | Faster | Slower |
| CSP | Strict-friendly | Needs unsafe-eval |
| Default | Production and modern dev | Legacy or dynamic |

## The build pipeline in practice

The CLI resolves the entry point, runs the Angular compiler, bundles with esbuild, applies budgets, hashes assets, and emits a browser bundle plus optional server bundle. Lazy routes become separate chunks. SSR and prerendering are additional targets in the same workspace. Source maps and optimization settings are per configuration, so production builds enable minification, tree-shaking, and critical CSS inlining.

## Common pitfalls

- Editing generated files or \`angular.json\` by hand when a schematic or builder option exists.
- Disabling AOT to "fix" a template error that is actually a real type mismatch.
- Blowing the initial bundle budget by importing a heavy library into a standalone root component.
- Mixing builders from different Angular versions after an upgrade.
- Assuming \`ng serve\` output equals the production bundle; optimization and SSR behave differently.

## Best practices

Keep configurations explicit, use budgets as guardrails, prefer lazy routes for feature areas, and run \`ng build --configuration production\` in CI rather than relying on the dev server. Use \`ng update\` to run migrations instead of manual version bumps.

## Interview soundbite

**The CLI is the workspace orchestrator, and AOT versus JIT is the choice between compiling templates at build time for speed and safety, or in the browser for flexibility.**`,
      code: `// angular.json (abridged) — projects and build targets
{
  "projects": {
    "shop": {
      "architect": {
        "build": {
          "builder": "@angular/build:application",
          "options": {
            "browser": "src/main.ts",
            "index": "src/index.html",
            "styles": ["src/styles.css"],
            "budgets": [
              { "type": "initial", "maximumWarning": "500kB" }
            ]
          },
          "configurations": {
            "production": { "optimization": true, "outputHashing": "all" }
          }
        }
      }
    }
  }
}

// Commands that matter day to day:
// ng serve                 -> Vite dev server, HMR, source maps
// ng build                 -> AOT compiled, hashed production bundles
// ng generate component x  -> scaffold files and update imports
// ng update @angular/core  -> run version migrations`,
      codeLanguage: "typescript",
      explanation:
        "The CLI orchestrates a workspace of projects and build targets, while AOT compiles templates during the build and JIT compiles them in the browser.",
      followUpQuestions: [
        "Why does AOT produce smaller bundles than JIT?",
        "What does the esbuild-based application builder change compared with webpack?",
        "How do bundle budgets protect application performance?",
        "When might JIT still be the right choice?",
      ],
    },
  ],
};
