import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "../types";

export const jsTopicsPart2Browser: InterviewTopic[] = [
  {
    id: "js-browser-performance",
    title: "DOM, Browser APIs & Performance",
    icon: "🌐",
    questions: [
      {
        id: "js-event-propagation",
        question: "Explain event capturing, bubbling, and delegation with examples.",
        answer: `DOM events travel through three phases: **capture** from \`window\` down to the target, the **target** phase, then **bubble** back up to \`window\`. Event delegation attaches a single listener to a common ancestor and uses \`event.target\` (usually with \`closest()\`) to decide which child triggered the event, so current and dynamically added children work with one handler.

## The Three Phases

When an event fires, the browser builds a propagation path from \`window\` through the document and ancestors to the target element, then back up. Listeners registered with \`addEventListener(type, fn, true)\` (or \`{ capture: true }\`) run during the downward capture phase. Listeners on the target run in the target phase. Listeners registered normally run during the upward bubble phase, unless the event type does not bubble.

Two event properties are easy to confuse. \`event.target\` is the deepest element that was clicked or changed; \`event.currentTarget\` is the element whose listener is currently executing. Delegation relies on that distinction: the listener sits on the parent, so \`currentTarget\` is the list, while \`target\` is the clicked button or text node inside an item.

Propagation can be stopped with \`stopPropagation()\`, which prevents listeners on later nodes from running, or \`stopImmediatePropagation()\`, which also skips remaining listeners on the current node. \`preventDefault()\` is unrelated to propagation — it cancels the browser's default action such as following a link or submitting a form.

## Walkthrough

The code panel attaches one click listener to \`#todo-list\`. When a user clicks an \`<li>\`, \`event.target.closest('li[data-id]')\` walks up from the clicked node to the nearest list item. If none exists, or the item is outside the list, the handler returns. Otherwise it reads \`dataset.id\`, so items added later work without new listeners. A second listener registered with \`true\` on \`document\` logs during capture, before the list listener runs. The modal example calls \`stopPropagation()\` so clicks inside it do not reach document-level handlers.

## Capture vs Bubble vs Delegation

| Mechanism | Direction | When to use | Watch out for |
|---|---|---|---|
| Capture | \`window\` down to target | Global analytics, intercept before target | Fires before target handlers |
| Target | On the target element | Normal element behavior | \`target === currentTarget\` |
| Bubble | Target up to \`window\` | Most app handlers | Non-bubbling events like \`focus\` |
| Delegation | Listener on ancestor, bubble or capture | Lists, tables, menus, dynamic children | Filter with \`closest()\` and containment |

## Common Pitfalls

- **Non-bubbling events:** \`focus\`, \`blur\`, \`mouseenter\`, \`mouseleave\`, and \`load\` do not bubble; use \`focusin\`, \`focusout\`, and \`mouseover\` for delegation.
- **Text node targets:** \`event.target\` may be a text node in older engines; \`closest()\` exists on elements, so guard with \`event.target instanceof Element\`.
- **Overusing \`stopPropagation()\`:** it silently breaks analytics, outside-click handlers, and component composition.
- **Matching too broadly:** a delegated selector can catch nested elements; always verify with \`closest()\` and check \`list.contains(item)\`.
- **Adding a listener per row:** hundreds of listeners waste memory and are easy to leak on re-render.

## Best Practices

- Delegate repeated item interactions to a stable container and call \`closest()\` against a specific selector.
- Prefer \`{ capture: true }\` only when you need to observe or intercept before target handlers.
- Use \`{ signal }\` from an \`AbortController\` or \`removeEventListener\` to clean up listeners on teardown.
- Use \`preventDefault()\` deliberately for forms and links, and never as a substitute for stopping propagation.
- Mark scroll and touch listeners \`{ passive: true }\` when you do not call \`preventDefault()\`.

## Interview Soundbite

Events capture down, hit the target, and bubble up — delegation puts one listener on an ancestor and uses target plus closest() so it handles future children too.`,
        code: `const list = document.querySelector('#todo-list');

// One delegated listener handles current and future <li> items.
list.addEventListener('click', (event) => {
  const item = event.target.closest('li[data-id]');
  if (!item || !list.contains(item)) return; // ignore clicks outside items
  console.log('toggle', item.dataset.id);
});

// Capture phase runs before the target's own handlers (third arg = true).
document.addEventListener('click', (event) => {
  console.log('captured on document, phase:', event.eventPhase); // 1
}, true);

// target is the clicked node; currentTarget is the element with the listener.
list.addEventListener('click', (event) => {
  console.log('clicked', event.target.tagName, 'listener on', event.currentTarget.id);
});

// Only stop propagation when a widget must not leak clicks to ancestors.
const modal = document.querySelector('#modal');
modal.addEventListener('click', (event) => event.stopPropagation());`,
        codeLanguage: "javascript",
        explanation:
          "Propagation moves through capture, target, and bubble phases, and delegation exploits bubbling so a single ancestor listener can serve dynamic children via target.closest().",
        followUpQuestions: [
          "Which events do not bubble, and what are their delegatable equivalents?",
          "What is the difference between stopPropagation and preventDefault?",
          "How does event delegation behave when the listener uses capture: true?",
          "What is event delegation in React and how does it differ from native listeners?",
        ],
      },
      {
        id: "js-dom-reflow",
        question:
          "How do DOM reads and writes trigger reflow and repaint, and how do you avoid layout thrashing?",
        answer: `Changing the DOM or CSS invalidates style and layout. Reading geometry such as \`offsetHeight\`, \`scrollTop\`, or \`getBoundingClientRect()\` forces the browser to flush pending style and layout synchronously so it can return an accurate number. Interleaving reads and writes in a loop — **layout thrashing** — triggers repeated forced reflows; batch all reads first, then all writes, and animate \`transform\` and \`opacity\`.

## The Rendering Pipeline

The browser processes visual updates in stages: **style** (match selectors and compute values), **layout or reflow** (compute box sizes and positions), **paint** (rasterize fills, text, shadows into layers), and **composite** (assemble layers on the GPU). Not every change runs every stage:

- Changing \`color\` or \`background\` skips layout; it only needs paint.
- Changing \`width\`, \`height\`, \`top\`, \`left\`, or font properties triggers layout and paint.
- Changing \`transform\` or \`opacity\` on a promoted layer can run on the compositor alone.

Normally the browser batches DOM mutations and recalculates style and layout lazily, just before paint. A **forced synchronous layout** happens when JavaScript asks for a layout-dependent value after dirtying the DOM, because the browser must compute layout immediately to answer.

## Walkthrough

In the code panel, \`thrash()\` sets \`box.style.width\` and then reads \`box.offsetWidth\` for every box. The first write invalidates layout; the read forces a full reflow; the next write invalidates again, and so on — N forced reflows for N boxes. \`batched()\` reads every \`offsetWidth\` before writing anything, so the browser computes layout once for the read phase and once for the write phase. \`slide()\` switches to \`transform\`, which avoids layout. \`renderItems()\` builds nodes in a \`DocumentFragment\` and inserts them in one operation.

## Operations and Costs

| Operation | Pipeline cost | Cheaper alternative |
|---|---|---|
| Read geometry after DOM write | Forced synchronous layout | Read everything first |
| \`width\` / \`height\` / \`top\` / \`left\` change | Layout + paint | \`transform\`, \`opacity\` |
| \`appendChild\` in a loop | Repeated invalidation | \`DocumentFragment\` or one \`innerHTML\` |
| \`innerHTML +=\` in a loop | Reparse and relayout each time | Collect HTML or nodes, insert once |
| Toggling classes per element | Style recalc per element | Toggle a class on a container |
| \`getComputedStyle\` on every frame | Style flush | Cache values, sample sparingly |

## Common Pitfalls

- **Read-write interleaving:** even innocent logging like \`el.textContent = el.offsetHeight\` inside a loop thrashes layout.
- **Measuring after style changes in the same task:** split into a read pass and a write pass with \`requestAnimationFrame\`.
- **Animating layout properties:** animating \`width\`, \`margin\`, or \`top\` runs layout every frame; prefer \`transform\`.
- **Forgetting forced reflows inside libraries:** carousels and virtual lists often measure per item; check the Performance panel for purple "Recalculate Style" and green "Layout" bars marked with a warning triangle.
- **Abusing \`will-change\`:** promoting many layers wastes GPU memory.

## Best Practices

- Batch reads and writes, or alternate them across frames using \`requestAnimationFrame\` (read first, write in the callback).
- Use \`transform\` and \`opacity\` for motion; add \`will-change\` only right before an animation and remove it afterward.
- Build DOM off-screen with \`DocumentFragment\`, and avoid repeated \`innerHTML\` concatenation.
- Use \`content-visibility: auto\` and virtualization for long lists to skip off-screen layout and paint.
- Profile with the Performance panel and fix the longest Layout / Recalculate Style blocks first.

## Interview Soundbite

Reflow and repaint are lazy until code reads geometry — then the browser flushes layout synchronously; batch reads before writes, build DOM once, and animate only transform and opacity.`,
        code: `const boxes = document.querySelectorAll('.box');

// BAD: each write invalidates layout, each read forces a synchronous reflow.
function thrash() {
  for (const box of boxes) {
    box.style.width = box.offsetWidth + 10 + 'px';
  }
}

// GOOD: batch reads into phase 1, writes into phase 2 — one layout pass.
function batched() {
  const widths = Array.from(boxes, (box) => box.offsetWidth); // read phase
  boxes.forEach((box, i) => {
    box.style.width = widths[i] + 10 + 'px'; // write phase
  });
}

// Cheapest animation: transform and opacity skip layout entirely.
function slide(box) {
  box.style.transition = 'transform 200ms ease-out';
  box.style.transform = 'translateX(40px)';
}

// Build off-DOM with a fragment, then insert once.
function renderItems(items) {
  const fragment = document.createDocumentFragment();
  for (const text of items) {
    const li = document.createElement('li');
    li.textContent = text;
    fragment.appendChild(li);
  }
  document.querySelector('#list').appendChild(fragment);
}`,
        codeLanguage: "javascript",
        explanation:
          "Layout thrashing comes from interleaving DOM writes with geometry reads, and batching reads before writes plus using transform/opacity and fragments keeps rendering to a single layout per frame.",
        followUpQuestions: [
          "Which CSS properties trigger layout, paint, and composite respectively?",
          "When does reading offsetHeight cause a forced synchronous layout?",
          "How does requestAnimationFrame help separate reads from writes?",
          "What does will-change do to the compositor, and why can overusing it hurt?",
        ],
      },
      {
        id: "js-storage-cookies",
        question:
          "Compare cookies, localStorage, sessionStorage, and IndexedDB — when do you use each?",
        answer: `**Cookies** are tiny (about 4 KB) key-value pairs automatically sent with matching HTTP requests, which suits session identifiers when set \`HttpOnly\`, \`Secure\`, and \`SameSite\`. **localStorage** stores roughly 5–10 MB synchronously per origin until cleared, **sessionStorage** is the same but scoped to a single tab, and **IndexedDB** is an asynchronous, large, indexed database for structured or binary client data.

## Deeper Mechanics

Cookies are managed by the browser and attached to every HTTP request matching their domain, path, and security attributes — convenient for authentication, wasteful for large data, and vulnerable to theft via XSS unless marked \`HttpOnly\` (unreadable by JavaScript) and \`Secure\` (HTTPS only). \`SameSite=Lax\` or \`Strict\` controls cross-site sending; \`SameSite=None\` requires \`Secure\`. Cookies also have expiry via \`Expires\` or \`Max-Age\`.

Web Storage exposes a synchronous key-value API. \`localStorage\` persists across sessions for the origin; \`sessionStorage\` survives reloads but is isolated per tab. Both store only strings and block the main thread while reading or writing, so avoid large payloads. Changes to \`localStorage\` fire a \`storage\` event in *other* same-origin tabs, which is useful for logout synchronization.

IndexedDB is an asynchronous, transactional object database with indexes, cursors, and large quota. It suits offline caches, drafts, files, and structured records. The Cache API and the Origin Private File System are alternatives for HTTP response caching and file-like storage. All client-side storage is origin-scoped and readable by scripts on that origin, so it is not a safe place for long-lived secrets.

## Walkthrough

The code panel writes a non-sensitive theme preference in a cookie with \`SameSite=Lax\`, stores structured preferences in \`localStorage\` as JSON, keeps a form draft in \`sessionStorage\`, and opens an IndexedDB database with a \`notes\` object store for larger records. The note about \`Set-Cookie\` shows how a server should set an auth session cookie with \`HttpOnly\`, \`Secure\`, and \`SameSite=Lax\`.

## Storage Compared

| Storage | Capacity | Lifetime | Access | Sent to server | Typical use |
|---|---|---|---|---|---|
| Cookies | ~4 KB each | Expiry or session | Sync, string | Yes, every match | Sessions, flags |
| localStorage | ~5–10 MB | Until cleared | Sync, string | No | Theme, preferences |
| sessionStorage | ~5–10 MB | Per tab session | Sync, string | No | Drafts, wizard state |
| IndexedDB | Large quota | Until cleared | Async, structured | No | Offline data, files |

## Common Pitfalls

- **Storing JWTs in localStorage:** any XSS can read them; prefer \`HttpOnly\` cookies for session tokens.
- **Synchronous blocking:** serializing megabytes into localStorage freezes rendering and input.
- **Quota errors:** both localStorage and IndexedDB can throw \`QuotaExceededError\`, especially in private browsing; wrap writes in \`try/catch\`.
- **Expecting sessionStorage isolation across tabs:** duplicating a tab copies sessionStorage once, then they diverge.
- **Assuming \`storage\` fires in the same tab:** it only fires in other documents of the same origin.
- **Missing cookie attributes:** cookies without \`Secure\` or \`SameSite\` are rejected or restricted by modern browsers.

## Best Practices

- Keep session tokens in server-set \`HttpOnly\`, \`Secure\`, \`SameSite\` cookies; keep only non-sensitive UI state in Web Storage.
- Store JSON with versioned keys, and handle parse failures and quota errors defensively.
- Use an async wrapper around IndexedDB (such as \`idb\`) and close connections when done.
- Treat all client storage as untrusted input; validate before rendering.
- Use \`storage\` events to sync logout or theme changes across tabs.

## Interview Soundbite

Cookies are small and travel with requests, Web Storage is synchronous string storage per origin or tab, and IndexedDB is the async database — use HttpOnly cookies for sessions and reserve client storage for non-sensitive data.`,
        code: `// Cookie: sent to the server on matching requests; scope it with attributes.
document.cookie = 'theme=dark; Path=/; Max-Age=31536000; SameSite=Lax';

// Auth sessions should be set by the server: Set-Cookie: sid=abc; HttpOnly; Secure; SameSite=Lax

// localStorage: synchronous, persistent per origin — keep it small and non-sensitive.
localStorage.setItem('prefs', JSON.stringify({ theme: 'dark', density: 'compact' }));
const prefs = JSON.parse(localStorage.getItem('prefs') ?? '{}');

// sessionStorage: same API, survives reloads but not closing the tab.
sessionStorage.setItem('draft', 'hello');

// IndexedDB: async, transactional, large capacity.
function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('app-db', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('notes', { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveNote(note) {
  const db = await openDb();
  const tx = db.transaction('notes', 'readwrite');
  tx.objectStore('notes').put(note);
}`,
        codeLanguage: "javascript",
        explanation:
          "Choose cookies for small data that must accompany HTTP requests, Web Storage for small synchronous per-origin or per-tab state, and IndexedDB for large asynchronous structured data.",
        followUpQuestions: [
          "Why is localStorage risky for storing authentication tokens?",
          "How do HttpOnly, Secure, and SameSite cookie attributes improve security?",
          "How would you sync a logout action across multiple open tabs?",
          "What happens when localStorage exceeds its quota?",
        ],
      },
      {
        id: "js-cors-preflight",
        question: "What is CORS, why do preflight requests happen, and how do you fix CORS errors?",
        answer: `**CORS** (Cross-Origin Resource Sharing) is a browser-enforced relaxation of the same-origin policy: a page may read a cross-origin response only if the server opts in with an \`Access-Control-Allow-Origin\` header matching the page's origin. Requests that are not "simple" — custom headers, \`PUT\`/\`PATCH\`/\`DELETE\`, or \`Content-Type: application/json\` — trigger an \`OPTIONS\` preflight first, so real fixes live on the server or in a same-origin dev proxy, never in browser request code.

## Same-Origin Policy and Simple Requests

Two URLs share an origin when scheme, host, and port all match. Without CORS, scripts could read responses from another origin using the user's ambient cookies. Browsers therefore send cross-origin requests with an \`Origin\` header and block JavaScript from reading the response unless the server explicitly allows that origin.

A **simple request** can be sent directly without a preflight when it uses \`GET\`, \`HEAD\`, or \`POST\`, only CORS-safelisted headers, and a content type of \`application/x-www-form-urlencoded\`, \`multipart/form-data\`, or \`text/plain\`. The server must still return \`Access-Control-Allow-Origin\`; otherwise the response is blocked. A **preflighted request** first sends \`OPTIONS\` with \`Access-Control-Request-Method\` and \`Access-Control-Request-Headers\`. Only after the server approves with \`Access-Control-Allow-Methods\` and \`Access-Control-Allow-Headers\` does the browser send the actual request.

Credentialed requests (\`credentials: 'include'\`) are stricter: the server must echo an exact origin — \`*\` is rejected — and send \`Access-Control-Allow-Credentials: true\`. The server should also send \`Vary: Origin\` so shared caches do not serve one origin's CORS headers to another.

## Walkthrough

The code panel shows an Express-style middleware that allowlists a trusted origin, echoes it in \`Access-Control-Allow-Origin\`, sets \`Vary: Origin\`, permits credentials and custom headers, and replies \`204\` to \`OPTIONS\` preflights. On the client, \`fetch\` calls the API with \`credentials: 'include'\` and JSON headers. In development, a Vite or Next.js proxy that forwards \`/api\` to the backend makes requests same-origin and avoids CORS entirely.

## Simple vs Preflighted

| Aspect | Simple request | Preflighted request |
|---|---|---|
| Methods | \`GET\`, \`HEAD\`, \`POST\` | \`PUT\`, \`PATCH\`, \`DELETE\`, custom |
| Content-Type | Form or plain text | \`application/json\` and others |
| Custom headers | None allowed | Triggers preflight |
| Extra round trip | No | \`OPTIONS\` before the real request |
| Response check | Needs \`ACAO\` to read body | Needs preflight approval + \`ACAO\` |

## Common Pitfalls

- **Trying to fix CORS from the frontend:** adding headers to \`fetch\` makes it preflighted; it never grants permission.
- **Wildcard with credentials:** \`Access-Control-Allow-Origin: *\` fails when credentials are included.
- **Forgetting allowed headers or methods:** preflight succeeds partially or fails, and the real request never runs.
- **Unreadable response headers:** custom headers like \`X-Request-Id\` require \`Access-Control-Expose-Headers\`.
- **Reading CORS errors as network failures:** the browser blocks the response and logs details only to the console; \`fetch\` rejects with a generic \`TypeError\`.

## Best Practices

- Configure CORS on the API with an explicit origin allowlist, not a blanket wildcard.
- Handle \`OPTIONS\` with \`204\`, set \`Access-Control-Max-Age\` to cache preflights, and include \`Vary: Origin\`.
- Use a dev proxy for local development so cookies and relative URLs behave like production.
- Keep credentials minimal; use token headers or same-site cookies where possible.
- Remember CORS protects browser users, not APIs — validate auth and CSRF on the server.

## Interview Soundbite

CORS is the server telling the browser which origins may read its responses, and preflight is the browser asking permission with OPTIONS before sending non-simple requests — fix it with server headers or a proxy.`,
        code: `// Server-side fix: Express middleware allowing one trusted origin.
app.use((req, res, next) => {
  const origin = req.headers.origin;
  const allowed = ['https://app.example.com'];
  if (allowed.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin); // echo exact origin
    res.setHeader('Vary', 'Origin'); // caches must key on the Origin header
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Max-Age', '600'); // cache preflight 10 min
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204); // preflight
  next();
});

// Client: credentials mode must match the server's credential headers.
const res = await fetch('https://api.example.com/me', {
  method: 'POST',
  credentials: 'include',
  headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
  body: JSON.stringify({ ok: true }),
});
if (!res.ok) throw new Error('Request failed: ' + res.status);`,
        codeLanguage: "javascript",
        explanation:
          "CORS failures are decided by browser checks against server response headers, so fixes belong in server CORS configuration or a same-origin proxy, with preflight headers complete for non-simple requests.",
        followUpQuestions: [
          "What makes an HTTP request simple versus preflighted?",
          "Why does Access-Control-Allow-Origin: * fail with credentials?",
          "Why is a CORS failure reported as a generic TypeError by fetch?",
          "How does Vary: Origin prevent cache poisoning of CORS headers?",
        ],
      },
      {
        id: "js-web-apis-observer-worker",
        question:
          "When do you use IntersectionObserver, ResizeObserver, MutationObserver, and Web Workers?",
        answer: `Use \`IntersectionObserver\` for visibility (lazy images, infinite scroll, ad viewability), \`ResizeObserver\` for element-size changes (responsive components, chart sizing), and \`MutationObserver\` for DOM tree changes; none require scroll, resize, or polling loops. Use **Web Workers** for CPU-heavy work — parsing, crypto, image processing — because they run on a background thread with no DOM access and communicate with the page through \`postMessage\`.

## Why Observers Beat Polling

Listening to \`scroll\` and calling \`getBoundingClientRect()\` forces layout on every event and burns main-thread time. Observers are delivered asynchronously by the browser in batches, usually before paint, and let the browser optimize internally. \`IntersectionObserver\` reports how much of a target intersects a root (viewport by default), with thresholds and \`rootMargin\` to pre-trigger loads. \`ResizeObserver\` fires when an element's content box changes — something \`window.resize\` cannot detect for layout-driven changes. \`MutationObserver\` batches DOM mutations and is useful for integrating third-party widgets or sanitizing injected markup.

A Web Worker is a separate global scope with its own event loop. It cannot touch the DOM or \`window\`, but it can use \`fetch\`, \`IndexedDB\`, \`WebAssembly\`, and \`postMessage\` with structured cloning or transferable objects for cheap ownership transfer. Workers keep animations and input responsive during heavy computation; module workers support ES imports.

## Walkthrough

In the code panel, \`IntersectionObserver\` watches every \`img[data-src]\`. When an image enters within 200 px of the viewport, the callback copies \`dataset.src\` into \`src\` and calls \`unobserve\` so it stops being tracked. The worker section spawns a module worker, posts a large payload, and listens for results. The \`dispose\` function calls \`observer.disconnect()\` and \`worker.terminate()\` so neither keeps running after the component unmounts.

## Browser APIs Compared

| API | Watches | Callback timing | Main use |
|---|---|---|---|
| \`IntersectionObserver\` | Target vs viewport or root | Async, batched | Lazy load, infinite scroll |
| \`ResizeObserver\` | Element content size | Before paint | Responsive widgets, charts |
| \`MutationObserver\` | DOM tree mutations | Microtask | Third-party DOM integration |
| \`requestAnimationFrame\` | Display refresh | Before each paint | Animation loops |
| Web Worker | Heavy computation | Separate thread | Offload CPU work |

## Common Pitfalls

- **Not disconnecting observers:** an observer tied to a removed component keeps references alive; call \`disconnect()\`.
- **ResizeObserver loop errors:** mutating size synchronously inside a ResizeObserver callback can trigger "ResizeObserver loop completed with undelivered notifications"; defer the change or use \`requestAnimationFrame\`.
- **Assuming workers can access the DOM:** they cannot; use \`OffscreenCanvas\` or return data to the main thread instead.
- **Posting huge objects repeatedly:** structured clone copies data; transfer \`ArrayBuffer\`s or batch messages.
- **Over-observing:** observing thousands of nodes with high-frequency thresholds costs memory and callback time.

## Best Practices

- Prefer observers to manual scroll/resize measurement and polling.
- Unobserve one-shot targets such as lazy images, and disconnect everything on teardown.
- Use \`rootMargin\` and modest thresholds for smooth lazy loading without layout jumps.
- Keep workers coarse-grained: send batched jobs, transfer large buffers, and terminate idle workers.
- Consider \`scheduler.yield()\` for small tasks before reaching for a worker.

## Interview Soundbite

Observers replace scroll, resize, and polling hacks with batched browser notifications for visibility, size, and DOM mutations, while Web Workers move genuinely heavy computation off the main thread using postMessage.`,
        code: `// Lazy-load images as they approach the viewport.
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const img = entry.target;
      img.src = img.dataset.src;
      observer.unobserve(img); // one-shot: stop watching once loaded
    }
  },
  { rootMargin: '200px 0px', threshold: 0.01 }
);
document.querySelectorAll('img[data-src]').forEach((img) => observer.observe(img));

// Web Worker: offload heavy work; main thread only exchanges messages.
const worker = new Worker('/workers/parse.js', { type: 'module' });
worker.postMessage({ type: 'parse', payload: hugeText });
worker.onmessage = (event) => console.log('parsed rows:', event.data.length);
// Inside /workers/parse.js:
// self.onmessage = ({ data }) => { const rows = heavyParse(data.payload); self.postMessage(rows); };

// Always clean up observers and workers when the component unmounts.
function dispose() {
  observer.disconnect();
  worker.terminate();
}`,
        codeLanguage: "javascript",
        explanation:
          "Observers provide efficient batched notifications for visibility, element size, and DOM mutations, and Web Workers move CPU-bound work to another thread so the main thread stays responsive.",
        followUpQuestions: [
          "How does IntersectionObserver improve on scroll listeners for lazy loading?",
          "What causes the ResizeObserver loop limit exceeded error?",
          "What can and cannot a Web Worker access?",
          "When would you use a SharedArrayBuffer or transferable objects with workers?",
        ],
      },
      {
        id: "js-memory-gc-leaks",
        question:
          "How does garbage collection work in JavaScript, and what are common memory leaks? How do you find them?",
        answer: `JavaScript uses **reachability-based tracing garbage collection**: an object is collectable when no chain of references from roots (globals, the call stack, active closures, Web APIs) reaches it. V8 adds generational optimization — a fast scavenger copies live young objects between semi-spaces and promotes survivors to old space, where mark-sweep-compact eventually runs. A "leak" in JS means something still reachable holds memory you no longer need, typically through lingering listeners, timers, closures, detached DOM nodes, or unbounded caches.

## How V8's GC Works

Memory is divided into a **new space** for short-lived objects and an **old space** for survivors. Allocation happens in the young generation; when it fills, a **scavenge** copies still-reachable objects to the other semi-space and discards the rest. Objects that survive a couple of scavenges are promoted to old space. When old space fills, **mark-sweep-compact** marks everything reachable from roots, sweeps unmarked objects, and compacts fragments. Modern V8 runs much of this concurrently and incrementally to keep pauses short, but allocation pressure still costs CPU time and cache locality.

Because reachability is the criterion, reference cycles are fine — two objects referencing each other with no root path are both collected. The flip side is that any stray root reference keeps an entire subgraph alive: a single detached \`<div>\` retained in an array may keep its children, listeners, and closures.

## Walkthrough

The code panel shows two classic leaks. First, \`render()\` stores every created \`<li>\` in a module-level \`Map\`. When \`list.innerHTML = ''\` removes the rows, the \`Map\` still holds strong references, so the detached nodes never get collected — fix with \`WeakMap\` for node-keyed metadata. Second, \`mountWidget()\` starts a \`setInterval\` and a document click listener that close over a 100,000-element array. Without the returned cleanup calling \`clearInterval\` and \`removeEventListener\`, the timer and listener act as roots and keep the whole closure scope alive.

## Common Leak Sources

| Leak | How it happens | Fix |
|---|---|---|
| Forgotten timers | \`setInterval\` never cleared | Return cleanup and call \`clearInterval\` |
| Listeners | \`addEventListener\` without removal | \`AbortController\` signal or cleanup |
| Detached DOM | Removed nodes kept in arrays/maps | \`WeakMap\`, null references on removal |
| Closures | Callback captures large scope forever | Narrow captured variables |
| Global variables | Accidental globals or growing arrays | \`const\`/\`let\`, bounded buffers |
| Unbounded caches | \`Map\` grows without eviction | LRU cap or \`WeakMap\` |

## Pitfalls

- **Believing \`WeakMap\` values are weak:** only keys are weak; a value referencing its key can still keep things alive indirectly via roots.
- **Assuming \`delete\` frees memory immediately:** GC timing is nondeterministic; removing a reference only makes memory eligible.
- **Keeping \`console.log\` references:** logged objects can retain graphs in DevTools while the console is open.
- **Ignoring framework lifecycles:** subscriptions, observers, and stores must be torn down on unmount or route change.
- **Measuring only heap size:** a large heap can be intentional caching; look for monotonic growth after repeated actions.

## Best Practices

- Always pair creation with cleanup: timers, intervals, listeners, observers, workers, and subscriptions.
- Use \`WeakMap\` and \`WeakRef\` for caches keyed by objects when eviction on collection is acceptable.
- Take DevTools heap snapshots before and after an action, filter by constructor, and inspect retainer paths to the GC root.
- Use the Allocation instrumentation timeline to spot repeated allocations that survive collections.
- Prefer event delegation and \`{ signal }\` listeners to reduce teardown mistakes.

## Interview Soundbite

GC frees whatever is unreachable from roots, so leaks are leftover references — timers, listeners, detached DOM, closures, and unbounded caches — and the fix is cleanup plus heap snapshots to find the retainer path.`,
        code: `// Leak 1: removed DOM nodes kept alive by a module-level strong Map.
const cache = new Map();
function render(rows) {
  const list = document.querySelector('#rows');
  list.innerHTML = ''; // nodes leave the DOM but cache still references them
  for (const row of rows) {
    const el = document.createElement('li');
    el.textContent = row.name;
    cache.set(row.id, el);
    list.appendChild(el);
  }
}

// Fix: WeakMap lets entries vanish when the node is no longer referenced.
const safeCache = new WeakMap();

// Leak 2: forgotten timer and listener keep the closure scope reachable.
function mountWidget(root) {
  const state = { data: new Array(100000).fill('x') };
  const id = setInterval(() => console.log(state.data.length), 1000);
  const onClick = () => console.log('clicked');
  document.addEventListener('click', onClick);
  return () => {
    clearInterval(id); // without cleanup the interval holds state forever
    document.removeEventListener('click', onClick);
  };
}`,
        codeLanguage: "javascript",
        explanation:
          "Tracing GC reclaims only unreachable objects, so memory leaks are unintentional strong references held by timers, listeners, closures, detached nodes, or unbounded caches that cleanup and heap snapshots expose.",
        followUpQuestions: [
          "How do scavenge and mark-sweep-compact differ in V8?",
          "Why can a WeakMap still cause a memory leak if the value references the key?",
          "How would you investigate steadily growing memory in a single-page app?",
          "Why are reference cycles not a leak in modern JavaScript?",
        ],
      },
    ],
  },
];

export const jsMetaPart2Browser: Record<string, FrontendQuestionMeta> = {
  "js-event-propagation": {
    slug: "js-event-capturing-bubbling-delegation",
    difficulty: "easy",
    priority: "very-high",
    tags: ["dom", "events", "event-delegation", "bubbling", "capturing"],
    relatedQuestionIds: ["js-dom-reflow", "js-web-apis-observer-worker", "js-debounce-throttle"],
    estimatedReadMinutes: 4,
    frontendVersions: ["Modern Browsers"],
  },
  "js-dom-reflow": {
    slug: "js-dom-reflow-repaint-layout-thrashing",
    difficulty: "medium",
    priority: "very-high",
    tags: ["dom", "reflow", "layout-thrashing", "performance", "rendering"],
    relatedQuestionIds: ["js-event-propagation", "js-web-apis-observer-worker", "js-debounce-throttle"],
    estimatedReadMinutes: 5,
    frontendVersions: ["Modern Browsers"],
  },
  "js-storage-cookies": {
    slug: "js-cookies-localstorage-sessionstorage-indexeddb",
    difficulty: "easy",
    priority: "high",
    tags: ["cookies", "localstorage", "sessionstorage", "indexeddb", "storage"],
    relatedQuestionIds: ["js-cors-preflight", "js-memory-gc-leaks", "js-modules-memoize"],
    estimatedReadMinutes: 4,
    frontendVersions: ["Modern Browsers"],
  },
  "js-cors-preflight": {
    slug: "js-cors-preflight-options-headers",
    difficulty: "medium",
    priority: "high",
    tags: ["cors", "preflight", "same-origin-policy", "http", "browser-security"],
    relatedQuestionIds: ["js-fetch-abort", "js-storage-cookies", "js-event-loop-microtasks"],
    estimatedReadMinutes: 5,
    frontendVersions: ["Modern Browsers"],
  },
  "js-web-apis-observer-worker": {
    slug: "js-intersection-resize-mutation-observer-workers",
    difficulty: "medium",
    priority: "medium",
    tags: ["intersection-observer", "web-workers", "resize-observer", "browser-apis", "performance"],
    relatedQuestionIds: ["js-dom-reflow", "js-debounce-throttle", "js-memory-gc-leaks"],
    estimatedReadMinutes: 5,
    frontendVersions: ["Modern Browsers"],
  },
  "js-memory-gc-leaks": {
    slug: "js-garbage-collection-memory-leaks",
    difficulty: "hard",
    priority: "high",
    tags: ["garbage-collection", "memory-leaks", "weakmap", "v8", "performance"],
    relatedQuestionIds: ["js-web-apis-observer-worker", "js-modules-memoize", "js-event-propagation"],
    estimatedReadMinutes: 6,
    frontendVersions: ["Modern Browsers"],
  },
};

export const jsVisualizationsPart2Browser: Record<string, Diagram> = {
  "js-event-propagation": {
    type: "flow",
    title: "Event Propagation Phases and Delegation",
    direction: "horizontal",
    data: [
      {
        label: "1. Capture Phase\nwindow → document → ancestors → target",
        color: "primary",
        children: [{ label: "Listeners with capture: true" }],
      },
      {
        label: "2. Target Phase\nHandlers on the clicked element run",
        color: "info",
        children: [{ label: "event.target === event.currentTarget" }],
      },
      {
        label: "3. Bubble Phase\ntarget → ancestors → document → window",
        color: "accent",
        children: [{ label: "Non-bubbling: focus, blur, mouseenter" }],
      },
      {
        label: "4. Event Delegation\nOne listener on an ancestor",
        color: "success",
        children: [
          { label: "event.target.closest('li[data-id]')" },
          { label: "Works for dynamically added children" },
        ],
      },
    ],
  },
  "js-dom-reflow": {
    type: "layers",
    title: "Browser Rendering Pipeline: Style → Layout → Paint → Composite",
    data: [
      {
        label: "1. Recalculate Style — resolve matched rules and computed values",
        color: "primary",
      },
      {
        label: "2. Layout / Reflow — compute box geometry and positions",
        color: "accent",
      },
      {
        label: "3. Paint — rasterize colors, text, borders and shadows into layers",
        color: "info",
      },
      {
        label: "4. Composite — GPU assembles layers into the final frame",
        color: "success",
      },
    ],
  },
  "js-storage-cookies": {
    type: "table-visual",
    title: "Client-Side Storage Options Compared",
    data: [
      {
        label: "Cookies",
        color: "primary",
        children: [
          { label: "Size: about 4 KB per cookie" },
          { label: "Sent with every matching HTTP request" },
          { label: "Use HttpOnly + Secure + SameSite for sessions" },
        ],
      },
      {
        label: "localStorage",
        color: "info",
        children: [
          { label: "Size: about 5–10 MB per origin" },
          { label: "Synchronous string key-value store" },
          { label: "Persists until explicitly cleared" },
        ],
      },
      {
        label: "sessionStorage",
        color: "accent",
        children: [
          { label: "Same API and size as localStorage" },
          { label: "Scoped to one tab session" },
          { label: "Good for drafts and wizard state" },
        ],
      },
      {
        label: "IndexedDB",
        color: "success",
        children: [
          { label: "Large quota, asynchronous transactions" },
          { label: "Stores structured objects and blobs" },
          { label: "Best for offline data and files" },
        ],
      },
      {
        label: "Security Rule of Thumb",
        color: "warning",
        children: [
          { label: "Never store long-lived secrets in Web Storage" },
          { label: "XSS can read localStorage and sessionStorage" },
          { label: "HttpOnly cookies are unreadable by scripts" },
        ],
      },
    ],
  },
  "js-cors-preflight": {
    type: "flow",
    title: "Cross-Origin Request and Preflight Exchange",
    direction: "horizontal",
    data: [
      {
        label: "Browser Request\nOrigin: https://app.example",
        color: "primary",
        children: [{ label: "Target: https://api.example" }],
      },
      {
        label: "Simple or Preflighted?\nMethod + headers + content type",
        color: "info",
        children: [{ label: "JSON / PUT / custom headers → OPTIONS first" }],
      },
      {
        label: "Preflight OPTIONS\nAsks permission for origin, method, headers",
        color: "accent",
        children: [{ label: "Server returns 204 + ACAO / ACAM / ACAH" }],
      },
      {
        label: "Actual Request Sent\nBrowser attaches Origin header",
        color: "info",
        children: [{ label: "Cookies only with credentials: include" }],
      },
      {
        label: "Response Allowed?\nACAO must match origin or *",
        color: "success",
        children: [{ label: "Match: JS can read body" }, { label: "Mismatch: CORS error, body blocked" }],
      },
    ],
  },
  "js-web-apis-observer-worker": {
    type: "table-visual",
    title: "Choosing the Right Browser API",
    data: [
      {
        label: "IntersectionObserver",
        color: "primary",
        children: [
          { label: "Watches: target visibility in viewport or root" },
          { label: "Use: lazy images, infinite scroll, viewability" },
          { label: "Key calls: observe, unobserve, disconnect" },
        ],
      },
      {
        label: "ResizeObserver",
        color: "info",
        children: [
          { label: "Watches: element content-box size changes" },
          { label: "Use: responsive widgets, charts, virtual lists" },
          { label: "Avoid: mutating size synchronously in callback" },
        ],
      },
      {
        label: "MutationObserver",
        color: "accent",
        children: [
          { label: "Watches: DOM tree additions and attribute edits" },
          { label: "Use: third-party widget integration" },
          { label: "Delivered as a microtask batch" },
        ],
      },
      {
        label: "Web Worker",
        color: "success",
        children: [
          { label: "Runs JS on a background thread" },
          { label: "No DOM access; uses postMessage" },
          { label: "Use: parsing, crypto, image processing" },
        ],
      },
      {
        label: "requestAnimationFrame",
        color: "warning",
        children: [
          { label: "Runs once before the next paint" },
          { label: "Use: animation and visual updates" },
          { label: "Pauses in hidden tabs" },
        ],
      },
    ],
  },
  "js-memory-gc-leaks": {
    type: "flow",
    title: "Reachability-Based Garbage Collection and Leak Detection",
    direction: "horizontal",
    data: [
      {
        label: "1. Start From Roots\nwindow, globals, stack, live closures",
        color: "primary",
        children: [{ label: "Anything reachable is kept alive" }],
      },
      {
        label: "2. Mark Reachable\nTrace references from roots",
        color: "info",
        children: [{ label: "Young generation scavenged first" }],
      },
      {
        label: "3. Sweep Unmarked\nReclaim unreachable memory",
        color: "accent",
        children: [{ label: "Mark-sweep-compact in old space" }],
      },
      {
        label: "4. A Leak Is Still Reachable\nUnwanted root reference remains",
        color: "warning",
        children: [{ label: "Detached DOM, timers, listeners, caches" }],
      },
      {
        label: "5. Diagnose With DevTools\nHeap snapshots and allocation timeline",
        color: "success",
        children: [{ label: "Compare snapshots and follow retainer path" }],
      },
    ],
  },
};
