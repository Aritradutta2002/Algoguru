import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "../types";

export const feTopicsPerformance: InterviewTopic[] = [
  {
    id: "fe-performance",
    title: "Performance & Core Web Vitals",
    icon: "⚡",
    questions: [
      {
        id: "fe-core-web-vitals",
        question: "What are Core Web Vitals (LCP, INP, CLS), and how do you optimize each?",
        answer: `**Core Web Vitals** are three user-centric metrics Google uses to summarize loading, interactivity, and visual stability. **LCP** (Largest Contentful Paint) should be **≤ 2.5s**, **INP** (Interaction to Next Paint) **≤ 200ms**, and **CLS** (Cumulative Layout Shift) **≤ 0.1**, each judged at the **75th percentile** of real-user page loads. **TTFB** and **FCP** are supporting diagnostics: slow TTFB usually explains slow LCP, and FCP tells you when the first pixels appear.

## What each metric actually measures

- **LCP:** when the largest above-the-fold content element (hero image, heading, video poster) finishes rendering. It includes TTFB, resource load delay, resource load duration, and element render delay.
- **INP:** latency from a user interaction (click, tap, keypress) to the next frame painted, covering input delay, processing time of event handlers, and presentation delay. It replaced FID because FID only measured input delay before handlers ran.
- **CLS:** the sum of layout shift scores for unexpected shifts of visible elements during the page lifetime. Shifts within 500ms of user input are excluded.

## How to optimize each

**LCP:** cut TTFB with CDN edge caching and server rendering; preload the hero image with \`fetchpriority="high"\` and \`<link rel="preload">\`; serve AVIF/WebP at the right size; never lazy-load the LCP image; eliminate render-blocking CSS/JS and slow third-party fonts.

**INP:** break long JavaScript tasks on the main thread, yield with \`scheduler.yield()\` or \`setTimeout\`, defer non-urgent work (analytics, hydration) with \`requestIdleCallback\`, avoid heavy synchronous work in event handlers, use \`startTransition\` for non-urgent React updates, and trim third-party scripts. Show immediate visual feedback even while work is pending.

**CLS:** always set \`width\`/\`height\` or CSS \`aspect-ratio\` on images and videos, reserve space for ads/embeds, avoid injecting banners above existing content, use \`font-display: optional\` or matched fallback metrics (\`size-adjust\`) for web fonts, and animate only \`transform\`/\`opacity\`.

## Thresholds at a glance

| Metric | Good | Needs work | Poor | Main levers |
|---|---|---|---|---|
| LCP | ≤ 2.5s | 2.5–4.0s | > 4.0s | TTFB, preload, image format, render-blocking CSS |
| INP | ≤ 200ms | 200–500ms | > 500ms | Long tasks, hydration, event handler cost |
| CLS | ≤ 0.1 | 0.1–0.25 | > 0.25 | Media dimensions, ads, fonts, dynamic content |

## Common pitfalls

- Optimizing lab Lighthouse scores while field data at p75 is poor; lab and field disagree across real devices.
- Preloading or prioritizing too many assets, which delays the real LCP hero.
- Lazy-loading the hero image or waiting for hydration to render above-the-fold content.
- Measuring INP only on desktop clicks; keyboard, mobile taps, and repeated interactions matter.

## Best practices

- Instrument with the \`web-vitals\` library and report p75 by route, device class, and country.
- Prioritize the worst-performing template first; a single slow page type often dominates field data.
- Set performance budgets in CI (LCP, INP, JS bytes) and track regressions per release.
- Test on throttled mid-tier mobile hardware, not just a fast laptop.

## Interview soundbite

**LCP is about getting the hero painted fast, INP is about keeping the main thread free for interactions, and CLS is about never surprising the user with layout movement — all measured at p75 in the field.**`,
        code: `// Measure Core Web Vitals with web-vitals and report to your RUM endpoint
import { onCLS, onINP, onLCP, onTTFB, onFCP } from "web-vitals";

function send(metric) {
  const payload = JSON.stringify({
    name: metric.name,
    value: metric.value,
    rating: metric.rating, // "good" | "needs-improvement" | "poor"
    id: metric.id,
    navigationType: metric.navigationType,
    path: location.pathname,
  });
  // sendBeacon survives page unload
  navigator.sendBeacon("/rum/vitals", payload);
}

// Each observer reports when the value is finalized or on visibility change
onCLS(send, { reportAllChanges: false });
onINP(send, { reportAllChanges: false });
onLCP(send, { reportAllChanges: false });
onTTFB(send);
onFCP(send);

// In production, aggregate at p75 per route/device rather than averaging.`,
        codeLanguage: "javascript",
        explanation: "Optimize each Core Web Vital along its own critical path: LCP loading, INP main-thread responsiveness, and CLS layout stability, validated at p75 in field data.",
        followUpQuestions: [
          "Why did INP replace FID as the interactivity metric?",
          "Which LCP sub-parts would you inspect when TTFB is fast but LCP is still 4 seconds?",
          "How does hydration cause poor INP in React or Next.js apps?",
        ],
      },
      {
        id: "fe-measuring-performance",
        question: "How do you measure frontend performance in the lab and in the field (Lighthouse, RUM, PerformanceObserver, web-vitals)?",
        answer: `Use **lab tools** like Lighthouse, WebPageTest, and Chrome DevTools Performance for controlled, reproducible diagnosis during development and CI. Use **field data (RUM)** — the \`web-vitals\` library, the \`PerformanceObserver\` API, and CrUX/Search Console — to see what real users on real devices and networks experience. The two answer different questions: lab asks "why is it slow in this scenario?", field asks "how slow is it for our users, and where?".

## Mental model: lab vs field

- **Lab (synthetic):** fixed device, throttled network, no user interactions unless scripted. Great for waterfalls, traces, code-level attribution, and blocking CI regressions. Weak at capturing long-session INP, real device variance, and third-party behavior.
- **Field (RUM):** collected from real sessions, aggregated at **p75** (not averages, which hide slow tails). Segmented by route, device, country, connection, and release. Shows true Core Web Vitals, but needs instrumentation to attribute causes.
- **Browser APIs:** \`PerformanceObserver\` surfaces \`largest-contentful-paint\`, \`layout-shift\`, \`event\` (Event Timing for INP), \`longtask\`, \`resource\`, and \`navigation\` entries. \`web-vitals\` wraps these with correct attribution and lifecycle handling.

## Example walkthrough

A checkout page has good lab scores but complaints of lag:

1. Add \`web-vitals\` and report LCP, INP, CLS, TTFB with route, device memory, and connection type via \`sendBeacon\`.
2. Field data shows mobile p75 INP is 480ms only on the payment step.
3. In lab, emulate a mid-tier phone and run a CPU trace during "Apply coupon": a click handler synchronously recomputes totals and re-renders a large table.
4. Add INP attribution (\`onINP(..., { attribution: true })\`) to confirm the slow target selector and event type, then break the work into chunks and yield.
5. Deploy and verify RUM p75 drops; add a lab user flow assertion in CI.

## Comparison

| Aspect | Lab | Field (RUM) |
|---|---|---|
| Data source | Synthetic run | Real user sessions |
| Reproducibility | High | Variable |
| Coverage | Few scripted flows | All pages and devices |
| Best for | Debugging, regression gates | Prioritization, SLOs, validation |
| Key stats | Scores, traces | p75, distributions, segments |

## Common pitfalls

- Reporting averages instead of p75 and hiding the slow tail.
- Measuring only \`load\` or \`DOMContentLoaded\` instead of user-centric vitals.
- Forgetting that SPA route changes need soft-navigation measurement; \`web-vitals\` supports it, and many teams miss it.
- Sending too much RUM data without sampling or beacon batching, hurting performance you are trying to measure.
- Assuming Lighthouse's mobile emulation matches your actual users' devices.

## Best practices

- Instrument field RUM in production from day one, with attribution builds and sampling.
- Keep Lighthouse CI budgets for key routes and user flows.
- Correlate performance marks with business metrics (conversion, bounce) using custom timings.
- Segment by device class, route, and release; inspect distributions, not just single numbers.
- Use the Long Animation Frames API alongside long tasks for modern INP diagnosis.

## Interview soundbite

**Lab data tells you why a page is slow under controlled conditions; field RUM tells you how slow it really is for p75 of users — you need both, tied together by attribution.**`,
        code: `// Minimal RUM collector: observe vitals, attribute INP, and flush via sendBeacon
const queue = [];
let flushTimer;

function enqueue(entry) {
  queue.push({ ...entry, ts: Date.now(), path: location.pathname });
  clearTimeout(flushTimer);
  flushTimer = setTimeout(() => {
    navigator.sendBeacon("/rum/collect", JSON.stringify(queue.splice(0)));
  }, 3000);
}

// INP with event timing attribution
try {
  const eventObserver = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.interactionId) {
        enqueue({
          metric: "interaction",
          duration: Math.round(entry.duration),
          target: entry.target?.tagName,
          name: entry.name, // e.g. "pointerdown" or "keydown"
        });
      }
    }
  });
  eventObserver.observe({ type: "event", buffered: true, durationThreshold: 40 });
} catch (error) {
  console.warn("Event Timing API not supported", error);
}

// Layout shifts
new PerformanceObserver((list) => {
  const shift = list.getEntries().reduce((sum, e) => sum + e.value, 0);
  enqueue({ metric: "cls_so_far", value: Number(shift.toFixed(4)) });
}).observe({ type: "layout-shift", buffered: true });

// Navigation timing for TTFB and document milestones
const nav = performance.getEntriesByType("navigation")[0];
if (nav) enqueue({ metric: "ttfb", value: Math.round(nav.responseStart) });`,
        codeLanguage: "javascript",
        explanation: "Pair controlled lab traces for diagnosis with p75 field RUM built on PerformanceObserver and web-vitals for prioritization and validation.",
        followUpQuestions: [
          "How do you measure performance for client-side route transitions in a SPA?",
          "What is the Long Animation Frames API and how does it improve INP attribution?",
          "Why is p75 preferred over the mean when reporting Core Web Vitals?",
        ],
      },
      {
        id: "fe-image-optimization",
        question: "How do you optimize images for the web: formats, responsive delivery, lazy loading, and preventing CLS?",
        answer: `Images usually dominate page weight and LCP, so optimize along four axes: **modern format** (AVIF or WebP with fallbacks), **right dimensions** via \`srcset\` and \`sizes\` so mobile downloads mobile-sized files, **smart loading** (eager plus high priority for the LCP image, \`loading="lazy"\` for offscreen images), and **reserved space** with explicit \`width\`/\`height\` or \`aspect-ratio\` to prevent CLS. Ship images from a CDN or image optimizer rather than committing multiple derivatives by hand.

## Mental model

- **Format:** AVIF compresses best but costs more encode time and has slower decode support on very old devices; WebP is a safe broad baseline; JPEG/PNG are fallbacks. Use \`<picture>\` with AVIF, WebP, and fallback sources if you need broad compatibility.
- **Layout space:** the browser can only reserve space before load if it knows the aspect ratio. \`width\` and \`height\` attributes plus CSS \`height: auto\` give the browser that ratio automatically.
- **Priority:** \`loading="lazy"\` defers offscreen fetches but can delay LCP if used on the hero. \`fetchpriority="high"\` and an early preload help the LCP candidate; decorative offscreen assets get \`fetchpriority="low"\` or lazy loading.
- **Cropping/art direction:** \`<picture>\` \`media\` queries change crops per breakpoint; \`srcset\` with \`sizes\` lets the browser pick pixel density.

## Example walkthrough

A hero banner and a grid of 20 product thumbnails:

1. Hero: export AVIF/WebP derivatives at 640, 1024, 1600 widths. Mark it \`fetchpriority="high"\`, no lazy loading, add \`width\`/\`height\`, and preload it if it is the LCP element.
2. Product thumbnails below the fold: \`loading="lazy"\` and \`decoding="async"\`, sized around 200px with 1x/2x \`srcset\`.
3. Third-party embeds and below-fold illustrations stay lazy; avoid lazy-loading anything in the initial viewport.
4. Verify in DevTools Network that mobile picks the smaller candidate and LCP image loads early.

## Trade-offs

| Choice | Gain | Cost / caveat |
|---|---|---|
| AVIF | Smallest files | Encoding time; fallback for old browsers |
| WebP | Broad support, good savings | Larger than AVIF at equal quality |
| \`srcset\` + \`sizes\` | Right bytes per device | More URLs/CDN variants to manage |
| \`loading="lazy"\` | Saves offscreen bandwidth | Hurts LCP if applied above the fold |
| \`<picture>\` art direction | Better mobile crops | More markup, more assets to design |
| Inline SVG | Crisp, small for icons | Can bloat HTML; sanitize untrusted SVG |

## Common pitfalls

- Lazy-loading the hero or first-screen carousel images, directly harming LCP.
- Omitting \`width\`/\`height\` and using CSS backgrounds, causing layout shifts as images load.
- Serving a 2000px image into a 400px slot and letting CSS shrink it.
- Using \`sizes="100vw"\` on a card that is only a third of the viewport, causing oversized downloads.
- Forgetting compression quality; 60–80 quality AVIF/WebP is often visually indistinguishable.

## Best practices

- Automate transforms in the CDN or build: resize, format negotiation, and quality settings.
- Set dimensions or aspect ratio for every image, including dynamically inserted ones.
- Preload only the single LCP image; do not preload entire carousels.
- Audit with Lighthouse "Properly size images" and "Largest Contentful Paint image" diagnostics.

## Interview soundbite

**Serve the smallest modern-format image that fits the slot, load the LCP image eagerly with high priority, lazy-load everything below the fold, and always reserve its layout box.**`,
        code: `// Responsive hero + lazy gallery items with reserved dimensions
export function ProductGallery({ hero, products }: GalleryProps) {
  return (
    <section>
      <picture>
        <source
          type="image/avif"
          srcSet="/hero-640.avif 640w, /hero-1024.avif 1024w, /hero-1600.avif 1600w"
          sizes="(max-width: 768px) 100vw, 1200px"
        />
        <img
          src="/hero-1024.jpg"
          alt="Spring collection lookbook"
          width={1600}
          height={900}
          fetchPriority="high"
          decoding="async"
          className="hero-img"
        />
      </picture>

      <div className="product-grid">
        {products.map((product) => (
          <img
            key={product.id}
            src={product.imageUrl}
            srcSet={product.imageSrcSet}
            sizes="(max-width: 640px) 50vw, 220px"
            alt={product.name}
            width={220}
            height={220}
            loading="lazy"
            decoding="async"
          />
        ))}
      </div>
    </section>
  );
}`,
        codeLanguage: "tsx",
        explanation: "Image performance is format, responsive sizing, correct loading priority, and reserved layout space working together.",
        followUpQuestions: [
          "How does the browser choose a candidate from srcset and sizes?",
          "Why can lazy loading make LCP worse, and how do you verify which image is the LCP element?",
          "What is the difference between width/height attributes and CSS aspect-ratio for CLS?",
        ],
      },
      {
        id: "fe-js-bundle-optimization",
        question: "How do you reduce JavaScript bundle size and its runtime cost (code splitting, tree shaking, and more)?",
        answer: `JavaScript is the most expensive page resource because it must be downloaded, parsed, compiled, and executed on the main thread. Reduce it in three layers: **ship less code** (smaller or fewer dependencies, ESM tree shaking, modern browser targets), **ship it later or conditionally** (route-level and component-level code splitting, lazy loading, deferring third parties), and **ship it smaller** (minification, Brotli compression, removing duplicate polyfills). Always measure with a bundle analyzer and real-user data, not guesses.

## Mental model: bytes vs main-thread cost

A 300KB gzipped bundle is not just 300KB over the network — it is often 900KB parsed and hundreds of milliseconds of script evaluation on a mid-tier phone. That blocks LCP and hurts INP. Tree shaking only works with **ES modules** and side-effect-free packages: CommonJS \`require\`, barrel files that re-export everything, and top-level side effects prevent unused code from being removed. Mark packages \`"sideEffects": false\` where truthful and avoid importing entire libraries like \`import _ from "lodash"\`; prefer \`lodash-es\` or per-function imports.

## Example walkthrough

A dashboard ships a 1.4MB main bundle before optimization:

1. Run the Next.js or webpack bundle analyzer; find a chart library (400KB), a date library with locales (250KB), and an admin panel (300KB) that most users never open.
2. **Code split** admin and charts with dynamic \`import()\` and route-level splitting; prefetch only on hover/focus or when the section scrolls into view.
3. **Replace or trim** Moment.js with \`date-fns\` or \`Temporal\`-style helpers and import only needed locales; swap icon libraries for per-icon imports.
4. **Tree shaking check:** switch to ESM builds, remove barrel imports that pull in all modules, verify unused exports disappear from the analyzer.
5. **Delivery:** modern \`es2020\` target, Brotli compression, content-hashed long-lived CDN cache, and \`modulepreload\` for the entry chunk.
6. **Third parties:** load analytics after interaction or with \`defer\`; self-host or delay chat widgets and tag managers.

## Techniques and trade-offs

| Technique | Benefit | Caveat |
|---|---|---|
| Route-level splitting | Smaller initial JS | More requests; watch waterfall |
| Dynamic \`import()\` | Loads code on demand | Adds latency if not prefetched on intent |
| Tree shaking / ESM | Drops unused exports | Fails with CJS or side-effectful modules |
| Bundle analyzer | Finds real heavyweights | Only useful if run regularly in CI |
| Brotli / minify | Smaller transfer | Cheap win, not a substitute for less code |
| Modern target | Less transpilation/polyfill | Separate legacy bundle if needed |

## Common pitfalls

- Splitting too aggressively so navigation triggers a chain of waterfalls.
- Importing whole libraries or all locales for one function.
- Polyfilling everything for ancient browsers when few users need it; use differential serving or \`browserslist\`.
- Ignoring execution cost: moving code off the critical path matters as much as shrinking bytes.
- Letting third-party tag managers load arbitrary scripts that regress the bundle unnoticed.

## Best practices

- Set a JS budget per route in CI and fail or warn on regression.
- Analyze on every release; track first-load JS by route and p75 script evaluation time.
- Prefetch lazy chunks on hover, focus, or viewport proximity so code splitting does not feel slow.
- Prefer framework-native splitting (Next.js dynamic imports, React.lazy with Suspense) and keep server-only code out of client bundles.

## Interview soundbite

**Shrink what you send with tree shaking and modern targets, split what you don't need upfront with dynamic imports, and always measure both network bytes and main-thread execution.**`,
        code: `// Route-level split + intent prefetch + analyzer-friendly dynamic import
import dynamic from "next/dynamic";
import { useState } from "react";

// Heavy chart library only loads when the panel renders
const RevenueChart = dynamic(() => import("./RevenueChart"), {
  loading: () => <ChartSkeleton />,
  ssr: false, // canvas-based chart, no server HTML needed
});

function loadAdminModule() {
  // Warm the chunk on hover/focus, not on initial page load
  return import("./AdminPanel");
}

export function Dashboard({ showChart }: { showChart: boolean }) {
  const [adminOpen, setAdminOpen] = useState(false);

  return (
    <main>
      {showChart && <RevenueChart />}
      <button
        onMouseEnter={() => void loadAdminModule()}
        onFocus={() => void loadAdminModule()}
        onClick={() => setAdminOpen(true)}
      >
        Open admin
      </button>
      {adminOpen && <AdminPanelLazy />}
    </main>
  );
}

const AdminPanelLazy = dynamic(() => loadAdminModule().then((m) => m.AdminPanel));`,
        codeLanguage: "tsx",
        explanation: "Bundle optimization combines shipping less code through ESM and tree shaking with shipping it only when needed via code splitting and intent-based prefetching.",
        followUpQuestions: [
          "Why does tree shaking fail with CommonJS or barrel files, and how do you spot it in the bundle analyzer?",
          "When does code splitting make perceived performance worse instead of better?",
          "How would you decide whether to support an older browser with a legacy bundle?",
        ],
      },
      {
        id: "fe-resource-hints-caching",
        question: "How do you speed up page load with resource hints and caching — preconnect, preload, prefetch, preload headers, and CDN caching?",
        answer: `Resource hints tell the browser what you will need **before** it discovers it in the HTML, while HTTP caching and CDNs make repeat requests free. Use **\`preconnect\`** for critical third-party origins (fonts, API, image CDN), **\`dns-prefetch\`** as a fallback, **\`preload\`** for critical same-origin late-discovered assets like the LCP image or key fonts, **\`prefetch\`** for likely next navigations or lazy chunks, and **immutable caching** for hashed assets. The discipline is scarcity: hint only what is on the critical path, because every hint competes for bandwidth and priority.

## Mental model: which cost are you eliminating?

- **\`dns-prefetch\`:** DNS lookup only, cheap and widely supported.
- **\`preconnect\`:** DNS + TCP + TLS handshake to an origin. Valuable for cross-origin CDNs or APIs you know you'll hit; costs an idle connection, so limit to 2–4 origins.
- **\`preload\`:** fetches a specific high-priority resource early; must be matched by an actual use, or it triggers a wasteful duplicate-fetch warning. Use \`as="image"\`, \`as="font"\` with \`crossorigin\`, or \`as="script"\`.
- **\`prefetch\`:** low-priority fetch for a future navigation or chunk; browsers may ignore it under data-saver or slow networks.
- **\`fetchpriority="high"\`:** shifts priority within the same resource type; great for the LCP image tag.
- **HTTP 103 Early Hints / \`Link\` headers:** let the CDN send preload hints before the HTML body arrives.
- **Caching/CDN:** content-hashed immutable assets, \`stale-while-revalidate\` HTML, and edge POPs cut RTTs and origin load.

## Example walkthrough

A marketing page on \`www.example.com\` uses fonts from \`fonts.example.com\`, hero images from \`images.example.com\`, and calls \`api.example.com\` after load:

1. In \`<head>\`, add \`preconnect\` for \`fonts.example.com\` and \`images.example.com\` (critical), skip \`api.example.com\` until needed or use \`dns-prefetch\`.
2. Preload the LCP hero AVIF with \`imagesrcset\`/\`imagesizes\` matching the \`<img>\`, and add \`fetchpriority="high"\`.
3. Preload the single critical font file with \`crossorigin\` (fonts are always CORS requests).
4. Next route's JS chunk is prefetched on link hover or viewport; tiny prefetch cost buys instant navigation.
5. Hashed JS/CSS served with \`Cache-Control: public, max-age=31536000, immutable\`; HTML uses \`s-maxage=60, stale-while-revalidate=300\`.
6. The CDN sends \`103 Early Hints\` with \`Link: </hero.avif>; rel=preload; as=image\` while rendering HTML.

## Comparison

| Hint | What it saves | Use sparingly for | Watch out |
|---|---|---|---|
| \`dns-prefetch\` | DNS latency | Many third-party origins | Minor benefit if connection already warm |
| \`preconnect\` | DNS + TCP + TLS | 2–4 critical origins | Idle sockets, wastes resources if unused |
| \`preload\` | Discovery latency | Hero image, critical font, late CSS | Duplicate fetch if unused or mismatched |
| \`prefetch\` | Next-navigation latency | Likely next route/chunk | Wastes bandwidth on uncertain paths |
| \`Cache-Control\` immutable | Whole request | Hashed static assets | Never reuse filenames |
| CDN + SWR | Origin RTT | HTML, public API | Purge/invalidation strategy needed |

## Common pitfalls

- Preloading everything — hero carousel slides, all fonts, all route chunks — which delays the actual critical resource.
- Preloading a font without \`crossorigin\`, causing a double download.
- Preloading an image without \`imagesrcset\` when the \`<img>\` uses responsive \`srcset\`, leading to the wrong candidate being fetched.
- Using \`prefetch\` for dozens of links on a page, competing with LCP.
- Forgetting \`Vary: Accept-Encoding\` or cache-busting on CDN-cached responses.

## Best practices

- Identify the LCP element and critical origins first, then add the minimum hints that shorten that path.
- Verify hints in DevTools Network: check priority, initiator, and whether a resource loaded twice.
- Use Early Hints or CDN-injected preload headers to start fetching before HTML reaches the browser.
- Measure repeat views separately — caching wins show up there, hints mostly help first views.

## Interview soundbite

**Preconnect warms the connection, preload starts the critical fetch early, prefetch prepares the next step, and caching makes repeat visits nearly free — but each hint spends priority, so only hint the critical path.**`,
        code: `# Early Hints lets the CDN start critical fetches before HTML is ready
HTTP/1.1 103 Early Hints
Link: </hero-1024.avif>; rel=preload; as=image; imagesrcset="/hero-640.avif 640w, /hero-1024.avif 1024w"; imagesizes="100vw"
Link: <https://fonts.example.com>; rel=preconnect
Link: <https://images.example.com>; rel=preconnect

# Final HTML response with a short shared lifetime and background refresh
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Cache-Control: public, max-age=0, s-maxage=60, stale-while-revalidate=300
Vary: Accept-Encoding
Link: </app.8f3a2c.js>; rel=preload; as=script; crossorigin

# Hashed assets served from the CDN edge
HTTP/1.1 200 OK
Content-Type: application/javascript
Cache-Control: public, max-age=31536000, immutable`,
        codeLanguage: "http",
        explanation: "Resource hints shorten discovery and connection setup for the critical path, while hashed immutable caching and CDN edge delivery eliminate repeat-request latency.",
        followUpQuestions: [
          "How do Early Hints (103) interact with preload tags already in the HTML?",
          "Why does preloading a font without crossorigin trigger two downloads?",
          "How would you use the Speculation Rules API compared with link prefetch?",
        ],
      },
      {
        id: "fe-rendering-long-tasks",
        question: "How does the browser render a frame, and how do you fix long tasks, layout thrashing, and poor INP?",
        answer: `A frame is produced by the rendering pipeline: **JavaScript/style recalculation → layout → paint → composite**, with input events handled on the main thread between frames. Browsers aim for 60fps, giving roughly **16.7ms per frame** (8.3ms at 120Hz), and any task over **50ms** is a **long task** that can delay input handling, animation, and paint — the root cause of poor INP. Fixes: break or defer main-thread work, move heavy computation to **Web Workers**, avoid **layout thrashing**, and animate only \`transform\`/\`opacity\`.

## Mental model: one main thread, many jobs

The main thread runs your JavaScript, handles DOM mutations, style calculation, layout, paints, and input events. When a long task occupies it, a click waits before its handler even starts (input delay), and the resulting render can be pushed past the next frame (presentation delay). Layout thrashing occurs when code interleaves DOM reads that require up-to-date geometry (for example \`offsetHeight\`, \`getBoundingClientRect()\`, \`scrollTop\`) with writes like \`style.width = ...\`, forcing the browser to recalculate layout repeatedly inside one task.

## Example walkthrough

A search page feels janky while typing and filtering 5,000 rows:

1. Input handler runs synchronously: filters array, creates 5,000 DOM nodes, and reads \`offsetHeight\` in a loop — a 240ms long task. Each keystroke waits behind the previous one, so INP is ~350ms.
2. **Avoid layout thrashing:** batch all reads first, then all writes; or use CSS classes and let layout happen once.
3. **Yield between chunks:** process rows in slices inside \`requestAnimationFrame\` or \`scheduler.yield()\`, or use \`startTransition\`/debouncing so typing paints immediately and filtering renders later.
4. **Virtualize:** render only the ~20 visible rows instead of 5,000 nodes.
5. **Offload:** move scoring/sorting of large datasets to a Web Worker and post back a compact result. Keep event handlers tiny — update an input value instantly, then schedule heavier work.
6. **Composite-only animation:** replace animating \`top\`/\`left\`/\`width\` with \`transform\` and \`opacity\`, and add \`content-visibility: auto\` for offscreen sections.

## Fixes at a glance

| Problem | Symptom | Technique |
|---|---|---|
| Long JS task | High TBT, slow INP | Yield with \`scheduler.yield()\`/\`setTimeout\`, split chunks, defer analytics |
| Expensive render | Dropped frames, jank | Virtualize lists, memoize, \`startTransition\`, \`content-visibility\` |
| Layout thrashing | Forced reflow warnings | Batch DOM reads then writes; avoid geometry reads in loops |
| Heavy computation | Frozen UI | Web Workers, WASM, precompute on server |
| Animation jank | Stuttering transitions | Animate \`transform\`/\`opacity\` only; \`will-change\` sparingly |
| Hydration blocking input | Slow first interaction | Progressive/selective hydration, islands, defer non-critical widgets |

## Common pitfalls

- Using \`setTimeout(fn, 0)\` blindly; it still yields to the same task queue and can be starved. Prefer \`scheduler.yield()\` when supported with a fallback.
- Observing that a handler is "fast" while sync layout in it forces large recalculation; measure with Performance panel.
- Moving work to a Worker but posting huge objects back, causing serialization cost on the main thread.
- Virtualizing without handling focus, accessibility, and scroll position correctly.
- Chasing INP by shrinking only JavaScript bytes while third-party scripts still run long tasks.

## Best practices

- Record real traces with the Performance panel and look for Long Tasks, forced reflows, and Interaction traces.
- Keep handlers minimal; give immediate feedback, then defer heavy updates.
- Use \`scheduler.yield()\` with priority-aware yielding, \`AbortController\` for cancelled searches, and debounce only where it does not hurt perceived responsiveness.
- Prefer compositor-friendly animations and isolate expensive widgets with \`content-visibility: auto\`.
- Monitor long animation frames and INP attribution in the field.

## Interview soundbite

**Rendering is a single-threaded pipeline with a ~16ms frame budget; keep every task short, never mix DOM reads and writes, move heavy work off the main thread, and let the compositor handle animation.**`,
        code: `// Chunk heavy filtering work so typing stays responsive (INP-friendly)
async function yieldToMain() {
  if (typeof scheduler !== "undefined" && "yield" in scheduler) {
    return scheduler.yield();
  }
  return new Promise((resolve) => setTimeout(resolve, 0));
}

async function filterLargeDataset(rows, query, onProgress, signal) {
  const matches = [];
  const chunkSize = 400;

  for (let start = 0; start < rows.length; start += chunkSize) {
    if (signal.aborted) return matches; // newer keystroke cancelled this run

    const end = Math.min(start + chunkSize, rows.length);
    for (let i = start; i < end; i++) {
      if (rows[i].title.toLowerCase().includes(query)) {
        matches.push(rows[i]);
      }
    }

    onProgress(matches); // render a partial result quickly
    await yieldToMain();  // let input and paint run between chunks
  }

  return matches;
}

// Usage in an input handler: keep the handler itself tiny
let controller;
input.addEventListener("input", async (event) => {
  controller?.abort();
  controller = new AbortController();
  const results = await filterLargeDataset(rows, event.target.value.toLowerCase(), renderRows, controller.signal);
  if (!controller.signal.aborted) renderFinal(results);
});`,
        codeLanguage: "javascript",
        explanation: "Breaking long tasks with explicit yields, batching DOM reads/writes, and offloading heavy work to Workers keeps the main thread free to respond and paint within the frame budget.",
        followUpQuestions: [
          "What is the difference between input delay, processing time, and presentation delay in INP?",
          "When would you choose a Web Worker over time-slicing on the main thread?",
          "How do you detect forced synchronous layout in Chrome DevTools?",
        ],
      },
    ],
  },
];

export const feMetaPerformance: Record<string, FrontendQuestionMeta> = {
  "fe-core-web-vitals": {
    slug: "core-web-vitals-lcp-inp-cls",
    difficulty: "hard",
    priority: "very-high",
    tags: ["core-web-vitals", "lcp", "inp", "cls", "performance"],
    relatedQuestionIds: ["fe-measuring-performance", "fe-image-optimization", "fe-rendering-long-tasks"],
    estimatedReadMinutes: 7,
    frontendVersions: ["Core Web Vitals 2024 (INP)"],
  },
  "fe-measuring-performance": {
    slug: "measuring-performance-lab-vs-field",
    difficulty: "medium",
    priority: "high",
    tags: ["rum", "lighthouse", "performance-observer", "web-vitals", "monitoring"],
    relatedQuestionIds: ["fe-core-web-vitals", "fe-rendering-long-tasks", "fe-resource-hints-caching"],
    estimatedReadMinutes: 6,
  },
  "fe-image-optimization": {
    slug: "image-optimization-responsive-lazy-loading",
    difficulty: "easy",
    priority: "high",
    tags: ["images", "avif", "lazy-loading", "cls", "lcp"],
    relatedQuestionIds: ["fe-core-web-vitals", "fe-resource-hints-caching", "fe-js-bundle-optimization"],
    estimatedReadMinutes: 5,
  },
  "fe-js-bundle-optimization": {
    slug: "js-bundle-optimization-code-splitting",
    difficulty: "medium",
    priority: "high",
    tags: ["javascript", "bundling", "code-splitting", "tree-shaking", "performance"],
    relatedQuestionIds: ["fe-resource-hints-caching", "fe-rendering-long-tasks", "fe-measuring-performance"],
    estimatedReadMinutes: 6,
    frontendVersions: ["ES2020+", "HTTP/2"],
  },
  "fe-resource-hints-caching": {
    slug: "resource-hints-preload-prefetch-cdn",
    difficulty: "medium",
    priority: "medium",
    tags: ["preload", "preconnect", "prefetch", "caching", "cdn"],
    relatedQuestionIds: ["fe-http-caching", "fe-core-web-vitals", "fe-image-optimization"],
    estimatedReadMinutes: 5,
  },
  "fe-rendering-long-tasks": {
    slug: "rendering-pipeline-long-tasks-inp",
    difficulty: "hard",
    priority: "high",
    tags: ["rendering", "long-tasks", "inp", "web-workers", "main-thread"],
    relatedQuestionIds: ["fe-core-web-vitals", "fe-measuring-performance", "fe-js-bundle-optimization"],
    estimatedReadMinutes: 7,
    frontendVersions: ["Scheduler.yield", "Long Animation Frames API"],
  },
};

export const feVisualizationsPerformance: Record<string, Diagram> = {
  "fe-core-web-vitals": {
    type: "table-visual",
    title: "Core Web Vitals Thresholds and Levers",
    data: [
      { label: "LCP — Loading, good ≤ 2.5s", color: "primary", children: [{ label: "TTFB, CDN, preload hero image" }, { label: "Never lazy-load LCP image" }] },
      { label: "INP — Interactivity, good ≤ 200ms", color: "accent", children: [{ label: "Break long tasks, yield to main" }, { label: "Trim hydration and third parties" }] },
      { label: "CLS — Stability, good ≤ 0.1", color: "success", children: [{ label: "Reserve media dimensions" }, { label: "Font fallback metrics, ad slots" }] },
      { label: "TTFB — Supporting diagnostic", color: "info", children: [{ label: "Server response + edge cache" }, { label: "Explains slow LCP" }] },
      { label: "FCP — Supporting diagnostic", color: "muted", children: [{ label: "First pixels painted" }, { label: "Render-blocking resources" }] },
    ],
  },
  "fe-measuring-performance": {
    type: "layers",
    title: "Frontend Performance Measurement Stack",
    data: [
      { label: "Field RUM — Real user insights, p75 by route + device", color: "primary", children: [{ label: "web-vitals + sendBeacon" }, { label: "CrUX / Search Console" }] },
      { label: "Browser APIs — Attribution layer", color: "info", children: [{ label: "PerformanceObserver" }, { label: "Event Timing, LoAF, Resource Timing" }] },
      { label: "Lab tools — Controlled diagnosis", color: "accent", children: [{ label: "Lighthouse CI" }, { label: "DevTools Performance traces" }, { label: "WebPageTest" }] },
      { label: "Business correlation — Custom marks", color: "success", children: [{ label: "Conversion, bounce, revenue" }] },
    ],
  },
  "fe-image-optimization": {
    type: "flow",
    title: "Image Delivery Optimization Pipeline",
    direction: "horizontal",
    data: [
      { label: "Source asset\nDesign export", color: "muted", children: [{ label: "High-resolution master" }] },
      { label: "Transcode\nAVIF + WebP + fallback", color: "info", children: [{ label: "Quality 60–80" }, { label: "Multiple widths 640/1024/1600" }] },
      { label: "Responsive markup\nsrcset + sizes", color: "primary", children: [{ label: "Browser picks right candidate" }, { label: "picture for art direction" }] },
      { label: "Priority split\nHero eager, rest lazy", color: "warning", children: [{ label: "fetchpriority=high on LCP" }, { label: "loading=lazy below fold" }] },
      { label: "Reserve layout\nwidth + height / aspect-ratio", color: "success", children: [{ label: "Zero CLS on load" }, { label: "CDN edge delivery" }] },
    ],
  },
  "fe-js-bundle-optimization": {
    type: "graph",
    title: "Code Splitting and Tree Shaking Graph",
    data: {
      directed: true,
      nodes: [
        { id: "entry", label: "Entry\nmain.js", x: 10, y: 50, color: "primary" },
        { id: "shared", label: "Shared runtime\nReact, router", x: 38, y: 20, color: "info" },
        { id: "home", label: "Home route\ninitial chunk", x: 38, y: 80, color: "success" },
        { id: "charts", label: "Charts chunk\nimport() on demand", x: 68, y: 20, color: "accent" },
        { id: "admin", label: "Admin chunk\nprefetch on hover", x: 68, y: 80, color: "warning" },
        { id: "dropped", label: "Unused exports\nremoved by tree shaking", x: 90, y: 50, color: "muted" },
      ],
      edges: [
        { from: "entry", to: "shared", label: "static import" },
        { from: "entry", to: "home", label: "static import" },
        { from: "home", to: "charts", label: "dynamic import()" },
        { from: "home", to: "admin", label: "intent prefetch" },
        { from: "shared", to: "dropped", label: "ESM tree shake", directed: false },
      ],
    },
  },
  "fe-resource-hints-caching": {
    type: "table-visual",
    title: "Resource Hints vs Caching: What Each Solves",
    data: [
      { label: "dns-prefetch — DNS lookup only", color: "muted", children: [{ label: "Cheap hint for many origins" }, { label: "Seconds: tens of ms" }] },
      { label: "preconnect — DNS + TCP + TLS", color: "info", children: [{ label: "For 2–4 critical origins" }, { label: "Saves 1–3 RTTs" }] },
      { label: "preload — Fetch critical resource early", color: "primary", children: [{ label: "Hero image, critical font/CSS" }, { label: "Must match actual use" }] },
      { label: "prefetch — Prepare next navigation", color: "accent", children: [{ label: "Next route chunk or page" }, { label: "Low priority, may be skipped" }] },
      { label: "CDN + immutable cache — Zero repeat requests", color: "success", children: [{ label: "Hashed assets cached 1 year" }, { label: "HTML via s-maxage + SWR" }] },
    ],
  },
  "fe-rendering-long-tasks": {
    type: "flow",
    title: "Rendering Pipeline and Frame Budget (16.7ms at 60fps)",
    direction: "vertical",
    data: [
      { label: "Input event arrives — click / keypress", color: "primary", children: [{ label: "Main thread must be free to dispatch handler" }] },
      { label: "JavaScript + style recalculation", color: "info", children: [{ label: "Long tasks > 50ms block input + paint" }, { label: "Avoid read/write layout thrashing" }] },
      { label: "Layout — compute geometry", color: "warning", children: [{ label: "Batch DOM reads before writes" }, { label: "content-visibility skips offscreen work" }] },
      { label: "Paint + composite", color: "accent", children: [{ label: "Animate transform / opacity only" }, { label: "Compositor runs off main thread" }] },
      { label: "Yield to next frame — scheduler.yield / Worker", color: "success", children: [{ label: "Ship < 200ms INP at p75" }] },
    ],
  },
};
