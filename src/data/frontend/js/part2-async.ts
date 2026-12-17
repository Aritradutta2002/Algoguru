import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "../types";

export const jsTopicsPart2Async: InterviewTopic[] = [
  {
    id: "js-async-event-loop",
    title: "Async, Promises & Event Loop",
    icon: "⏱️",
    questions: [
      {
        id: "js-event-loop-microtasks",
        question: "Explain the JavaScript event loop, call stack, task queue, and microtask queue.",
        answer: `JavaScript is single-threaded: one call stack executes code to completion. The event loop repeatedly takes **one macrotask** (timer, user event, or I/O callback), runs it, then drains the **entire microtask queue** — promise reactions, \`queueMicrotask\`, and mutation observers — before it may render or pick the next macrotask.

## The Mental Model

The engine owns a **call stack** (currently running frames) and a **heap** (objects). The host browser provides Web APIs and queues. Timers, network requests, and DOM events complete outside the stack and enqueue callbacks when ready. Two queues matter most:

- **Task queue (macrotasks):** \`setTimeout\`, \`setInterval\`, UI events, \`MessageChannel\`, and I/O callbacks.
- **Microtask queue:** \`Promise.then/catch/finally\`, \`await\` continuations, \`queueMicrotask\`, and \`MutationObserver\`.

After every callback the loop asks: *is the call stack empty?* If yes, it drains microtasks until that queue is empty. Only then does it consider rendering: \`requestAnimationFrame\` callbacks, style recalculation, layout, and paint. This ordering is why a promise callback always runs before a \`setTimeout(..., 0)\` that was scheduled earlier.

## Step-by-Step Trace

For the snippet in the code panel, the output is \`script start\`, \`script end\`, \`promise 1\`, \`queueMicrotask\`, \`promise 2\`, \`promise 3\`, \`timeout\`.

1. Synchronous code logs \`script start\` and \`script end\`. The timer registers a macrotask; the \`.then\` and \`queueMicrotask\` calls enqueue microtasks.
2. The script finishes and the stack empties, so the microtask queue drains FIFO. \`promise 1\` runs and queues the next link in the chain, then the already-queued \`queueMicrotask\` callback runs.
3. Next, \`promise 2\` runs and queues \`promise 3\`, which also runs during the same drain — the queue is not released until it is completely empty.
4. The browser gets a render opportunity, then the timer task finally runs and logs \`timeout\`.

## Macrotasks vs Microtasks

| Aspect | Macrotask | Microtask |
|---|---|---|
| Examples | \`setTimeout\`, click, network I/O | \`Promise.then\`, \`await\`, \`queueMicrotask\` |
| Per loop turn | One task | All microtasks drained |
| Can delay rendering | Only if the task is long | Yes, if it keeps re-enqueueing |
| Starvation risk | Low | High with recursive microtasks |

## Common Pitfalls

- **Microtask starvation:** a recursive \`Promise.resolve().then(loop)\` never yields, so timers, clicks, and rendering freeze.
- **Assuming \`setTimeout(fn, 0)\` is immediate:** it waits for all current microtasks and may be clamped or throttled.
- **Blocking the main thread:** heavy synchronous work delays every queued callback regardless of queue priority.
- **Confusing \`requestAnimationFrame\` with microtasks:** rAF runs before paint, not after every callback.

## Best Practices

- Use microtasks for tiny follow-ups that must happen before paint; use macrotasks, \`scheduler.yield()\`, or \`setTimeout\` to split long work into chunks.
- Keep individual tasks short — roughly under 50 ms — so input and rendering stay responsive.
- Verify assumptions with the Performance panel, which separates tasks, microtasks, and rendering into distinct blocks.

## Interview Soundbite

One macrotask, then all microtasks, then maybe render — promise callbacks always beat timers, and endless microtasks starve the page.`,
        code: `console.log('script start');

setTimeout(() => console.log('timeout'), 0);

Promise.resolve()
  .then(() => console.log('promise 1'))
  .then(() => console.log('promise 2'))
  .then(() => console.log('promise 3'));

queueMicrotask(() => console.log('queueMicrotask'));

// Output: script start, script end, promise 1, queueMicrotask,
//         promise 2, promise 3, timeout
// Timers wait for the full microtask drain, even though the timer was queued first.
console.log('script end');`,
        codeLanguage: "javascript",
        explanation:
          "The event loop runs one macrotask at a time and fully drains the microtask queue between tasks, before any rendering or timer callback.",
        followUpQuestions: [
          "What happens if a microtask keeps enqueueing another microtask?",
          "Where does requestAnimationFrame fit relative to microtasks and paint?",
          "Does Node.js have the same event loop phases as the browser?",
          "How would you yield to the browser in the middle of a long computation?",
        ],
      },
      {
        id: "js-promise-combinators",
        question:
          "Compare Promise.all, Promise.allSettled, Promise.race, Promise.any, and Promise.withResolvers.",
        answer: `\`Promise.all\` resolves with an array of all values or rejects as soon as any input rejects. \`Promise.allSettled\` always resolves with a status object per input, \`Promise.race\` settles with the first promise to settle, \`Promise.any\` resolves with the first fulfillment and rejects with an \`AggregateError\` only if every input rejects, and \`Promise.withResolvers()\` returns a promise together with its \`resolve\` and \`reject\` functions.

## Deeper Mechanics

All combinators accept any iterable of promises or plain values and return a new promise. Internally they attach \`.then\` handlers to each input, so each input is observed and no rejection goes unnoticed by the combinator. \`Promise.all\` preserves **input order**, not completion order: fast results wait for slower ones. Its fail-fast rejection does not cancel the other promises — they keep running and their results are simply ignored.

\`Promise.withResolvers()\` (ES2024) solves the awkwardness of creating a deferred: instead of declaring \`let resolve\` outside a \`new Promise\` executor, you get \`{ promise, resolve, reject }\` directly. It is useful for bridging event-based APIs, queues, or storing resolvers for later user actions.

## Walkthrough

The example in the code panel shows each combinator with the same \`delay\` helper:

1. \`Promise.all\` resolves to \`['a', 'b']\` in input order even though \`'b'\` finishes first.
2. \`Promise.allSettled\` returns \`{ status: 'rejected', reason }\` for the failing task without throwing.
3. \`Promise.race\` returns \`'fast'\`, but note it would also reject if the fastest input rejected.
4. \`Promise.any\` ignores the early failure and resolves with \`'y'\`; if all failed, it would reject with \`AggregateError\` whose \`.errors\` array holds each reason.
5. \`Promise.withResolvers\` lets a timer resolve a promise whose resolver was captured outside the executor.

## Comparison

| Method | Resolves when | Rejects when | Result type |
|---|---|---|---|
| \`Promise.all\` | All fulfill | First rejection | Array of values |
| \`Promise.allSettled\` | All settle | Never | Array of status objects |
| \`Promise.race\` | First settles | First settles rejected | Single settled value |
| \`Promise.any\` | First fulfills | All reject | Single value or \`AggregateError\` |
| \`Promise.withResolvers\` | You call \`resolve\` | You call \`reject\` | \`{ promise, resolve, reject }\` |

## Common Pitfalls

- **Empty inputs:** \`all([])\` and \`allSettled([])\` resolve to \`[]\`, while \`race([])\` and \`any([])\` stay pending forever.
- **No cancellation:** rejecting fast in \`all\` leaves requests in flight; pair with \`AbortController\` when needed.
- **Unhandled rejections:** losing promises in \`race\` or \`any\` can still trigger \`unhandledrejection\` if they later fail.
- **\`any\` vs \`race\` confusion:** use \`any\` when you only care about the first success, such as racing mirror endpoints.

## Best Practices

- Reach for \`allSettled\` when partial failure is acceptable, and \`all\` only when every result is required.
- Implement timeouts with \`Promise.race\` or \`AbortSignal.timeout\`, and clean up timers in \`finally\`.
- Use \`withResolvers\` for deferred control flow instead of leaking resolver variables across scopes.

## Interview Soundbite

\`all\` is fail-fast and ordered, \`allSettled\` never rejects, \`race\` takes the first to settle, \`any\` takes the first to win, and \`withResolvers\` hands you the controls.`,
        code: `const delay = (ms, value, fail = false) =>
  new Promise((resolve, reject) =>
    setTimeout(() => (fail ? reject(new Error(value)) : resolve(value)), ms)
  );

async function demo() {
  // 1. all: fail-fast, results keep input order
  const all = await Promise.all([delay(30, 'a'), delay(10, 'b')]);
  console.log(all); // ['a', 'b']

  // 2. allSettled: never rejects, inspect each outcome
  const settled = await Promise.allSettled([delay(10, 'ok'), delay(20, 'bad', true)]);
  console.log(settled[1].status); // 'rejected'

  // 3. race: first to settle wins (resolve or reject)
  const first = await Promise.race([delay(50, 'slow'), delay(10, 'fast')]);
  console.log(first); // 'fast'

  // 4. any: first fulfillment wins; AggregateError if all reject
  const any = await Promise.any([delay(10, 'x', true), delay(30, 'y')]);
  console.log(any); // 'y'

  // 5. withResolvers: expose resolve/reject outside the executor
  const { promise, resolve } = Promise.withResolvers();
  setTimeout(() => resolve('done'), 10);
  console.log(await promise); // 'done'
}
demo();`,
        codeLanguage: "javascript",
        explanation:
          "Each promise combinator encodes a different aggregation policy — all, settled, first-settled, first-fulfilled, or externally controlled — and choosing the right one avoids accidental fail-fast or hanging behavior.",
        followUpQuestions: [
          "What does Promise.any reject with when every promise fails?",
          "How do Promise.all and Promise.allSettled differ on partial failure?",
          "How would you add a timeout to any promise?",
          "When would you use Promise.withResolvers instead of the Promise constructor?",
        ],
      },
      {
        id: "js-async-await-pitfalls",
        question: "What are the most common async/await pitfalls, and how do you avoid them?",
        answer: `An \`async\` function runs synchronously until its first \`await\`, always returns a Promise, and resumes in a microtask when the awaited value settles. The classic pitfalls are awaiting independent work sequentially, passing \`async\` callbacks to \`forEach\` (which ignores returned promises), and allowing rejected promises to go unhandled or be swallowed by an incomplete \`try/catch\`.

## Under the Hood

Calling an \`async\` function executes its body immediately up to the first \`await\`. At that point it suspends, returns a pending Promise to the caller, and schedules the continuation as a microtask once the awaited value is available. Each \`await\` is roughly \`Promise.resolve(value).then(continuation)\`. That means:

- **Errors become rejections** inside async functions, including synchronous throws before the first \`await\`.
- **Continuations are microtasks**, so they run before timers and rendering, just like \`.then\` callbacks.
- **A missing \`await\` lets the function return early**, leaving work running in the background.

## Walkthrough: Sequential vs Parallel

Suppose you need three user records and a posts list. Doing \`for (const id of ids) users.push(await fetchUser(id))\` takes the sum of all latencies. Using \`Promise.all(ids.map(fetchUser))\` starts all requests immediately and takes roughly the latency of the slowest one. The two are not interchangeable: use parallel awaits for independent work, and \`for...of\` with \`await\` only when each step genuinely depends on the previous one.

## Pitfall and Fix

| Pitfall | Why it hurts | Fix |
|---|---|---|
| Awaiting one by one in a loop | Total time adds up | \`Promise.all(items.map(fn))\` |
| \`items.forEach(async fn)\` | \`forEach\` discards returned promises | \`for...of\` or \`Promise.all\` |
| Forgetting \`return\` before a promise | Caller cannot await or catch | \`return await\` inside \`try\` |
| Not checking \`res.ok\` | HTTP 4xx/5xx are not rejections | Throw on \`!res.ok\` |
| Floating promises | Unhandled rejections or race conditions | Await, return, or attach \`.catch\` |

## Common Pitfalls

- **\`forEach\` with async callbacks:** the loop finishes before any callback does, so errors become unhandled rejections and results are lost.
- **Swallowing errors:** an empty \`catch {}\` hides failures; a \`try\` around code that *creates* a promise but does not \`await\` it catches nothing.
- **\`return await\` vs \`return\`:** outside \`try\`, \`return promise\` is fine; inside \`try/catch\`, you must \`await\` to catch the rejection in that block.
- **Stale race conditions:** two overlapping requests can resolve out of order; abort the previous one or track request ids.
- **Blocking parallelism accidentally:** awaiting inside a reducer or loop shrinks concurrency silently.

## Best Practices

- Start all independent promises first, then await them together with \`Promise.all\` or \`Promise.allSettled\`.
- Use \`for...of\` only for intentional sequential pipelines such as rate-limited writes.
- Keep async functions small, throw \`Error\` objects with context, and handle errors at a boundary that can show feedback or retry.
- Add \`AbortSignal\` support so pending work stops when the user navigates away.

## Interview Soundbite

Async/await is promises in nicer clothes — run independent work in parallel with \`Promise.all\`, never put async callbacks in \`forEach\`, and await every promise you start.`,
        code: `const fetchUser = (id) => fetch('/api/users/' + id).then((r) => r.json());

async function loadDashboard(ids) {
  // Pitfall 1: sequential awaits — total time is the sum of every request.
  // const users = []; for (const id of ids) users.push(await fetchUser(id));

  // Fix: independent work runs in parallel; Promise.all keeps result order.
  const [users, posts] = await Promise.all([
    Promise.all(ids.map(fetchUser)),
    fetch('/api/posts').then((r) => r.json()),
  ]);

  // Pitfall 2: forEach ignores async callbacks, so errors go unhandled.
  // ids.forEach(async (id) => { await save(id); });

  // Fix: sequential on purpose when ordering matters.
  for (const user of users) {
    await save(user);
  }

  return { users, posts };
}

async function save(user) {
  const res = await fetch('/api/users/' + user.id, {
    method: 'PUT',
    body: JSON.stringify(user),
  });
  if (!res.ok) throw new Error('Save failed: ' + res.status);
}`,
        codeLanguage: "javascript",
        explanation:
          "Async/await hides promise mechanics, so you must deliberately parallelize independent awaits, handle rejections, and never rely on forEach to await callbacks.",
        followUpQuestions: [
          "Why does forEach not wait for async callbacks?",
          "What is the difference between return await promise and return promise inside try/catch?",
          "How do you limit concurrency when you have hundreds of async tasks?",
          "Why does an async function return a new promise even when it returns an existing one?",
        ],
      },
      {
        id: "js-timers-starvation",
        question:
          "How do setTimeout, setInterval, and timer throttling work — and what is microtask starvation?",
        answer: `\`setTimeout\` and \`setInterval\` only guarantee a **minimum** delay. The callback is queued as a macrotask and runs after the current task finishes, all microtasks drain, and any earlier tasks complete. Nested timers are clamped to at least 4 ms after five levels of nesting, background tabs are throttled to roughly once per second or more, and a chain of microtasks that keeps re-enqueueing itself starves timers, input, and rendering completely.

## How Timers Are Scheduled

A timer call tells the host: "after at least \`delay\` ms, place this callback in the task queue." It does not interrupt running code and does not preempt microtasks. Key consequences:

- **\`setTimeout(fn, 0)\` is not immediate.** It yields to the current task and its microtasks, then waits for its turn.
- **Nested timer clamping:** after five nested timer levels, browsers enforce a 4 ms minimum delay, preventing tight timer loops.
- **\`setInterval\` drift and backlog:** the interval only schedules new runs; if the main thread is busy, runs are skipped or delayed, and a slow callback can overlap with the next tick.
- **Background throttling:** hidden tabs and occluded windows have timers throttled heavily to save battery, with even stricter rules for chained timers.

## Walkthrough

In the code panel, three things happen. First, a \`setTimeout(..., 0)\` is scheduled before a \`Promise.resolve().then(...)\`, yet the microtask logs first because the stack must empty and microtasks drain before any task runs. Second, the commented \`spin()\` function shows starvation: each microtask queues another microtask, so the microtask queue never empties and the timer never fires. Third, the \`setInterval\` pattern uses a \`running\` flag to skip overlapping runs and clears itself after ten seconds.

## Timer Behaviour by Scenario

| Scenario | Observed behaviour | Practical fix |
|---|---|---|
| \`setTimeout(fn, 0)\` | Waits for stack, microtasks, and earlier tasks | Do not rely on it for ordering |
| Deeply nested timers | Clamped to 4 ms minimum | Use recursive \`setTimeout\` carefully |
| Background tab | Throttled to ~1 s or more | Pause work on \`visibilitychange\` |
| Slow \`setInterval\` callback | Ticks drift and can overlap | Recursive \`setTimeout\` + guard flag |
| Recursive microtasks | Timer, input, and paint starve | Yield with \`setTimeout\` or \`scheduler.yield()\` |

## Common Pitfalls

- **Recursive promise chains for polling or batching** monopolize the microtask queue and freeze the UI.
- **Forgetting \`clearTimeout\` or \`clearInterval\`** on unmount or teardown keeps callbacks and captured state alive.
- **Using \`setInterval\` for async polling** without an overlap guard floods the server when responses are slow.
- **Expecting accurate animation timing from timers:** timers do not align with paint; use \`requestAnimationFrame\`.
- **Depending on exact zero-delay ordering** across timers — browser clamp rules differ by nesting depth.

## Best Practices

- Use recursive \`setTimeout\` (schedule the next run after the current one finishes) instead of \`setInterval\` for async work.
- Use \`scheduler.yield()\` or \`scheduler.postTask()\` with priority where supported to break up long tasks without starving input.
- Pause timers and polling when \`document.hidden\` is true, and resume on \`visibilitychange\`.
- Pair every interval or timeout with cleanup in a \`finally\` block or effect teardown.

## Interview Soundbite

Timers are lower bounds, not guarantees — microtasks drain first, nested timers get clamped, and a self-feeding microtask chain will starve timers and paint forever.`,
        code: `// 1. Ordering: microtasks beat timers even when the timer is scheduled first.
setTimeout(() => console.log('timeout'), 0);
Promise.resolve().then(() => console.log('microtask'));

// 2. Microtask starvation: recursive promise chains never yield to timers or paint.
let ticks = 0;
function spin() {
  if (ticks++ < 100000) Promise.resolve().then(spin);
}
// spin(); // uncomment: 'timeout' is blocked until the chain finishes

// 3. setInterval drift and overlap: guard against slow async callbacks.
let running = false;
const id = setInterval(async () => {
  if (running) return; // skip overlapping run
  running = true;
  try {
    await pollServer();
  } finally {
    running = false;
  }
}, 1000);
setTimeout(() => clearInterval(id), 10_000);

async function pollServer() {
  await new Promise((r) => setTimeout(r, 300));
}`,
        codeLanguage: "javascript",
        explanation:
          "Timers only enqueue macrotasks after a minimum delay, so microtask loops starve them while nested-timer clamping and tab throttling make wall-clock timing unreliable.",
        followUpQuestions: [
          "Why is setTimeout(fn, 0) delayed by other timers?",
          "How does requestAnimationFrame differ from setTimeout for animations?",
          "What happens to timers when a browser tab goes to the background?",
          "How would you split a 10-second synchronous computation without freezing the page?",
        ],
      },
      {
        id: "js-fetch-abort",
        question:
          "How does fetch work, and how do you cancel requests or enforce timeouts with AbortController?",
        answer: `\`fetch\` returns a Promise that resolves to a \`Response\` as soon as the response headers arrive — even for HTTP 404 or 500 — and rejects only on network failures or aborts. You pass an \`AbortController\`'s \`signal\` to cancel in-flight requests, then call \`controller.abort()\` or use \`AbortSignal.timeout(ms)\` for deadlines. Reading the body with \`.json()\` or \`.text()\` is a second asynchronous step that can also reject.

## Deeper Mechanics

\`fetch\` is two promises in one. The first resolves when the status line and headers are available; the body streams in afterward. That is why checking \`res.ok\` or \`res.status\` is mandatory — a 500 response is a fulfilled fetch. Also remember that \`res.json()\` consumes the body stream once; calling it twice throws.

Cancellation flows through \`AbortSignal\`. An \`AbortController\` owns a signal and an \`abort(reason)\` method. Passing \`{ signal }\` to \`fetch\` links them: calling \`abort()\` causes the pending fetch (and a pending body read) to reject. Without a reason, the rejection is a \`DOMException\` named \`AbortError\`; with a reason, the rejection is that reason. \`AbortSignal.timeout(ms)\` returns a signal that aborts after a deadline, and \`AbortSignal.any([...])\` combines several signals so either one can cancel the request.

## Walkthrough

The code panel shows a reusable \`fetchJson\` helper. It creates a controller, forwards any external signal into it, starts a timer that aborts on timeout, and clears the timer in \`finally\`. After \`await fetch\`, it explicitly throws when \`!res.ok\`, then awaits \`res.json()\`. In \`catch\`, aborts are logged distinctly before rethrowing so callers can decide whether to show a retry button. The helper removes its abort listener in \`finally\` so long-lived signals do not accumulate listeners.

## fetch vs XMLHttpRequest

| Feature | \`fetch\` | \`XMLHttpRequest\` |
|---|---|---|
| API style | Promise-based | Event-based, callback driven |
| Progress uploads | Limited (\`ReadableStream\` bodies) | \`upload.onprogress\` supported |
| HTTP errors | Resolve normally; check \`res.ok\` | \`onerror\` not fired for 4xx/5xx either |
| Cancellation | \`AbortSignal\` | \`xhr.abort()\` |
| Streaming responses | Yes, via \`res.body\` | Limited |

## Common Pitfalls

- **Assuming fetch rejects on 404/500:** it does not; always check \`res.ok\`.
- **Forgetting to abort on unmount or new input:** stale responses can overwrite newer state.
- **Treating CORS failures as server downtime:** a blocked CORS response surfaces as a generic \`TypeError\`, with details only in the console.
- **Not aborting body reads:** passing the signal covers \`.json()\` too, but only if the same signal was used for the request.
- **Leaking timers or listeners:** clear timeouts and remove abort listeners in \`finally\`.

## Best Practices

- Wrap fetch in a small helper that checks \`res.ok\`, parses errors, and supports \`signal\`.
- Use \`AbortSignal.timeout(ms)\` or \`AbortSignal.any\` instead of hand-rolled timeout wiring when targeting modern browsers.
- Prefer \`credentials: 'same-origin'\` by default and opt into \`'include'\` only when the API needs cross-origin cookies.
- Distinguish abort errors from real failures so cancelled requests do not trigger error toasts.

## Interview Soundbite

fetch resolves on HTTP errors and rejects only on network or abort failures — check res.ok, and wire AbortController or AbortSignal.timeout to every request that can outlive its UI.`,
        code: `async function fetchJson(url, { timeoutMs = 5000, signal } = {}) {
  const controller = new AbortController();
  const onAbort = () => controller.abort(signal.reason);
  signal?.addEventListener('abort', onAbort, { once: true });
  const timer = setTimeout(() => controller.abort(new Error('Timeout')), timeoutMs);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    // fetch only rejects on network errors; HTTP errors must be checked manually.
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json(); // reading the body is a second async step
  } catch (err) {
    if (err.name === 'AbortError') console.warn('Request cancelled');
    throw err;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

// Modern shorthand: one signal for timeout, optionally merged with others.
const signal = AbortSignal.any([AbortSignal.timeout(3000)]);
fetchJson('/api/items', { signal }).catch(() => {});`,
        codeLanguage: "javascript",
        explanation:
          "fetch only rejects on network or abort failures, so reliable clients check res.ok, read the body as its own async step, and pass an AbortSignal to cancel stale or slow requests.",
        followUpQuestions: [
          "Why does fetch not reject for a 500 response?",
          "How do AbortSignal.timeout and AbortSignal.any work together?",
          "What is the difference between abort() and abort(reason)?",
          "How would you cancel a fetch when a React component unmounts?",
        ],
      },
      {
        id: "js-async-patterns",
        question:
          "How do you implement retry with exponential backoff and a concurrency-limited task pool?",
        answer: `Retry with exponential backoff wraps a flaky async call in a loop that waits \`base × 2^attempt\` milliseconds plus random jitter between attempts, capped at a maximum and used only for transient, idempotent failures. A concurrency-limited pool keeps at most N tasks running at once by starting N worker loops that pull from a shared queue. Together they bound load: the pool prevents a burst of requests, and backoff prevents a thundering herd of synchronized retries.

## Deeper Mechanics

A naive \`Promise.all(items.map(fetchItem))\` starts every request immediately; with thousands of items that exhausts sockets, memory, and server rate limits. A pool inverts control: callers enqueue tasks and receive individual promises, while a fixed number of workers drain the queue. When a worker finishes, it decrements the active count and starts the next queued task. This is the same idea as \`p-limit\` or a semaphore.

Retries add a second control loop. For attempt \`n\`, the delay is \`min(maxDelay, baseDelay * 2^n)\` multiplied by a jitter factor. Jitter matters because without it, every failed client retries at the same instant — the classic thundering herd. Only retry errors that are safe and useful to retry: network timeouts, 429 with \`Retry-After\`, and 5xx on idempotent methods. Never blindly retry validation errors or non-idempotent POSTs without an idempotency key.

## Walkthrough

The code panel implements both primitives. \`createPool(limit)\` returns a function that enqueues \`{ task, resolve, reject }\` and triggers \`next()\`; \`next()\` starts work only while \`active < limit\` and re-invokes itself in \`finally\`. \`retry(fn, options)\` loops until success or exhaustion, doubling the backoff and adding up to 30% jitter each time. In production you would also respect \`Retry-After\` headers, accept an \`AbortSignal\` to stop waiting, and wrap the task in a timeout.

## Trade-offs

| Strategy | Best for | Risk |
|---|---|---|
| Unbounded \`Promise.all\` | A few fast tasks | Socket and memory exhaustion |
| Fixed pool (N workers) | Bulk API calls, uploads | Throughput capped by N |
| Batching | Database or bulk endpoints | Coarser error isolation |
| Fixed retry delay | Rare transient blips | Synchronized retries |
| Exponential + jitter | Rate limits, outages | Added latency; needs cap |
| Circuit breaker | Persistent upstream failure | Extra state to tune |

## Common Pitfalls

- **Retrying non-idempotent requests:** duplicate POSTs create duplicate orders or charges.
- **Retrying every error:** 400/401/403 will never succeed on retry; fail fast.
- **No jitter:** retries align and amplify the outage.
- **Unbounded retries or delay:** cap both attempts and total elapsed time.
- **Pool rejection bugs:** one failed task must not stop workers from draining the queue.
- **Ignoring cancellation:** retries should stop when the user cancels via \`AbortSignal\`.

## Best Practices

- Accept an \`AbortSignal\` in both the pool and retry helper, and abort pending sleeps.
- Log attempt number, delay, and final error for observability.
- Prefer established libraries like \`p-limit\` and \`p-retry\` in application code; implement from scratch only to demonstrate understanding.
- Combine the pool with per-task timeouts and idempotency keys for writes.

## Interview Soundbite

A pool bounds concurrency with N workers draining a queue, and backoff with jitter retries only transient failures at growing, randomized intervals — together they keep clients polite under load.`,
        code: `function createPool(limit) {
  const queue = [];
  let active = 0;
  const next = () => {
    if (active >= limit || queue.length === 0) return;
    active++;
    const { task, resolve, reject } = queue.shift();
    Promise.resolve().then(task).then(resolve, reject).finally(() => {
      active--;
      next();
    });
  };
  return (task) => new Promise((resolve, reject) => {
    queue.push({ task, resolve, reject });
    next();
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function retry(fn, { retries = 3, baseMs = 200, maxMs = 5000 } = {}) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn(attempt);
    } catch (err) {
      if (attempt >= retries) throw err;
      const backoff = Math.min(maxMs, baseMs * 2 ** attempt);
      const jitter = Math.random() * backoff * 0.3; // spread retries apart
      await sleep(backoff + jitter);
    }
  }
}

const run = createPool(3); // at most 3 tasks in flight
// await Promise.all(urls.map((url) => run(() => retry(() => load(url)))));`,
        codeLanguage: "javascript",
        explanation:
          "A fixed-size worker pool caps in-flight tasks while retry with capped exponential backoff and jitter recovers from transient failures without overwhelming the server.",
        followUpQuestions: [
          "Why is jitter necessary in exponential backoff?",
          "How would you add a circuit breaker on top of retry?",
          "Which HTTP errors should never be retried?",
          "How does p-limit implement concurrency limiting?",
        ],
      },
    ],
  },
];

export const jsMetaPart2Async: Record<string, FrontendQuestionMeta> = {
  "js-event-loop-microtasks": {
    slug: "js-event-loop-call-stack-microtask-order",
    difficulty: "hard",
    priority: "very-high",
    tags: ["event-loop", "microtasks", "call-stack", "async", "browser"],
    relatedQuestionIds: ["js-promise-combinators", "js-async-await-pitfalls", "js-timers-starvation"],
    estimatedReadMinutes: 6,
    frontendVersions: ["ES2023"],
  },
  "js-promise-combinators": {
    slug: "js-promise-all-race-any-allsettled",
    difficulty: "medium",
    priority: "very-high",
    tags: ["promises", "promise-all", "promise-any", "async"],
    relatedQuestionIds: ["js-async-await-pitfalls", "js-event-loop-microtasks", "js-async-patterns"],
    estimatedReadMinutes: 5,
    frontendVersions: ["ES2024"],
  },
  "js-async-await-pitfalls": {
    slug: "js-async-await-common-pitfalls",
    difficulty: "medium",
    priority: "very-high",
    tags: ["async-await", "promises", "error-handling", "foreach"],
    relatedQuestionIds: ["js-promise-combinators", "js-event-loop-microtasks", "js-fetch-abort"],
    estimatedReadMinutes: 5,
    frontendVersions: ["ES2023"],
  },
  "js-timers-starvation": {
    slug: "js-settimeout-setinterval-throttling-starvation",
    difficulty: "medium",
    priority: "high",
    tags: ["timers", "settimeout", "setinterval", "microtasks", "throttling"],
    relatedQuestionIds: ["js-event-loop-microtasks", "js-debounce-throttle", "js-async-patterns"],
    estimatedReadMinutes: 5,
    frontendVersions: ["Modern Browsers"],
  },
  "js-fetch-abort": {
    slug: "js-fetch-abortcontroller-timeout-cancel",
    difficulty: "medium",
    priority: "high",
    tags: ["fetch", "abortcontroller", "http", "promises", "browser-apis"],
    relatedQuestionIds: ["js-promise-combinators", "js-async-await-pitfalls", "js-cors-preflight"],
    estimatedReadMinutes: 5,
    frontendVersions: ["ES2023"],
  },
  "js-async-patterns": {
    slug: "js-retry-backoff-concurrency-pool",
    difficulty: "hard",
    priority: "high",
    tags: ["retry", "backoff", "concurrency", "async", "patterns"],
    relatedQuestionIds: ["js-promise-combinators", "js-fetch-abort", "js-timers-starvation"],
    estimatedReadMinutes: 6,
    frontendVersions: ["ES2023"],
  },
};

export const jsVisualizationsPart2Async: Record<string, Diagram> = {
  "js-event-loop-microtasks": {
    type: "flow",
    title: "Event Loop Turn: One Macrotask, Then Drain All Microtasks",
    direction: "vertical",
    data: [
      {
        label: "1. Run One Macrotask\nCall stack executes to completion",
        color: "primary",
        children: [{ label: "script, timer, click, I/O" }, { label: "Run-to-completion: no preemption" }],
      },
      {
        label: "2. Drain Microtask Queue\nUntil completely empty",
        color: "accent",
        children: [{ label: "Promise.then / await" }, { label: "queueMicrotask" }, { label: "MutationObserver" }],
      },
      {
        label: "3. Render Opportunity\nIf a frame is due",
        color: "info",
        children: [{ label: "requestAnimationFrame" }, { label: "Style → Layout → Paint" }],
      },
      {
        label: "4. Pick Next Macrotask\nFrom task queues",
        color: "success",
        children: [{ label: "Timers, input, network, MessageChannel" }],
      },
    ],
  },
  "js-promise-combinators": {
    type: "table-visual",
    title: "Promise Combinators Cheat Sheet",
    data: [
      {
        label: "Promise.all",
        color: "primary",
        children: [
          { label: "Resolves: all fulfill (input order)" },
          { label: "Rejects: first rejection (fail-fast)" },
          { label: "Result: array of values" },
          { label: "Use: dashboard data required together" },
        ],
      },
      {
        label: "Promise.allSettled",
        color: "info",
        children: [
          { label: "Resolves: when every input settles" },
          { label: "Never rejects" },
          { label: "Result: status + value/reason objects" },
          { label: "Use: partial failure is acceptable" },
        ],
      },
      {
        label: "Promise.race",
        color: "accent",
        children: [
          { label: "Settles: first input to settle" },
          { label: "Can reject if the fastest rejects" },
          { label: "Result: one settled value" },
          { label: "Use: timeouts, fastest mirror" },
        ],
      },
      {
        label: "Promise.any",
        color: "success",
        children: [
          { label: "Resolves: first fulfillment" },
          { label: "Rejects: AggregateError if all fail" },
          { label: "Result: first success value" },
          { label: "Use: redundant sources, first success" },
        ],
      },
      {
        label: "Promise.withResolvers",
        color: "warning",
        children: [
          { label: "Returns: { promise, resolve, reject }" },
          { label: "Settles when you call the functions" },
          { label: "Use: deferreds bridging event APIs" },
          { label: "Added in ES2024" },
        ],
      },
    ],
  },
  "js-async-await-pitfalls": {
    type: "flow",
    title: "What Happens When an Async Function Runs",
    direction: "horizontal",
    data: [
      {
        label: "1. Call Async Function\nRuns sync until first await",
        color: "primary",
        children: [{ label: "Code before await executes now" }],
      },
      {
        label: "2. Hit await\nSuspend & return pending Promise",
        color: "info",
        children: [{ label: "Caller receives Promise immediately" }],
      },
      {
        label: "3. Awaited Value Settles\nContinuation queued as microtask",
        color: "accent",
        children: [{ label: "Runs before timers and paint" }],
      },
      {
        label: "4. Resume & Finish\nOuter Promise resolves/rejects",
        color: "success",
        children: [{ label: "Throw → rejection, not sync error" }],
      },
      {
        label: "5. Pitfall Zone\nforEach ignores, loops serialize",
        color: "warning",
        children: [{ label: "Fix: Promise.all for independent work" }],
      },
    ],
  },
  "js-timers-starvation": {
    type: "flow",
    title: "Timer Scheduling and Microtask Starvation",
    direction: "horizontal",
    data: [
      {
        label: "setTimeout(fn, 0)\nRequest minimum delay",
        color: "primary",
        children: [{ label: "Not immediate" }],
      },
      {
        label: "Timer Registered\nClamped if nested 5+ levels",
        color: "info",
        children: [{ label: "Minimum 4ms nested clamp" }, { label: "Background tab: ~1s+" }],
      },
      {
        label: "Timer Macrotask Queued\nWaits behind current work",
        color: "accent",
        children: [{ label: "After sync stack empties" }],
      },
      {
        label: "Microtasks Must Drain\nRecursive .then blocks queue",
        color: "warning",
        children: [{ label: "Never-ending chain starves timer" }, { label: "No paint or input either" }],
      },
      {
        label: "Callback Finally Runs\nClear or re-schedule",
        color: "success",
        children: [{ label: "Prefer recursive setTimeout" }],
      },
    ],
  },
  "js-fetch-abort": {
    type: "graph",
    title: "fetch Lifecycle and AbortSignal Wiring",
    data: {
      nodes: [
        { id: "ctrl", label: "Ctrl", x: 8, y: 50, color: "primary" },
        { id: "sig", label: "Sig", x: 27, y: 50, color: "info" },
        { id: "fetch", label: "fetch", x: 46, y: 50, color: "info" },
        { id: "res", label: "Res", x: 68, y: 20, color: "success" },
        { id: "body", label: "Body", x: 89, y: 20, color: "success" },
        { id: "abort", label: "Abort", x: 12, y: 86, color: "warning" },
        { id: "err", label: "Err", x: 62, y: 84, color: "warning" },
      ],
      edges: [
        { from: "ctrl", to: "sig", label: "owns", directed: true },
        { from: "sig", to: "fetch", label: "signal", directed: true },
        { from: "fetch", to: "res", label: "headers + res.ok", directed: true },
        { from: "res", to: "body", label: "res.json()", directed: true },
        { from: "ctrl", to: "abort", label: "abort()", directed: true },
        { from: "abort", to: "sig", label: "flips aborted", directed: true },
        { from: "sig", to: "err", label: "rejects pending", directed: true },
        { from: "fetch", to: "err", label: "network fail", directed: true },
      ],
      directed: true,
      highlightPath: ["ctrl", "sig", "fetch", "res", "body"],
    },
  },
  "js-async-patterns": {
    type: "layers",
    title: "Resilient Async Execution Layers",
    data: [
      {
        label: "Concurrency Pool — max N in flight, queue the rest",
        color: "primary",
      },
      {
        label: "Retry with Backoff — capped exponential delay, add jitter, limit attempts",
        color: "accent",
      },
      {
        label: "Timeout and Cancellation — AbortSignal, per-task deadline, stop pending sleeps",
        color: "info",
      },
      {
        label: "Failure Policy — retry only transient idempotent errors, surface the rest fast",
        color: "success",
      },
    ],
  },
};
