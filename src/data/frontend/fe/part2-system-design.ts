import type { Diagram } from "@/data/recursionContent";
import type { FrontendQuestionMeta, InterviewTopic } from "../types";

export const feTopicsSystemDesign: InterviewTopic[] = [
  {
    id: "fe-system-design",
    title: "Frontend System Design",
    icon: "🏗️",
    questions: [
      {
        id: "fe-system-design-framework",
        question: "How do you approach a frontend system design interview? Walk through a structured framework.",
        answer: `Drive the interview with a repeatable framework: **clarify requirements and scope → establish non-functional targets → sketch the high-level architecture and component tree → define data flow, state, and API contracts → deep-dive one or two hard areas (performance, real-time, offline, accessibility) → discuss trade-offs, failure modes, and metrics**. The goal is not to draw every box; it is to show structured thinking, make explicit assumptions, and iterate with the interviewer.

## Mental model: RADIO plus depth

A useful sequence is **R**equirements, **A**rchitecture, **D**ata model/API, **I**mplementation deep dive, **O**ptimizations. Spend roughly 10–15% of time clarifying, 20% on architecture and data flow, 30–40% on deep dives the interviewer cares about, and the rest on trade-offs and failure handling. Keep returning to user experience and constraints: a dashboard for 50 internal analysts has very different requirements from a feed for 10 million mobile users.

## Example walkthrough: design a notifications panel

1. **Clarify:** who uses it, what actions exist (list, mark read, filter, real-time badge), platforms, expected volume, latency and accessibility expectations. State assumptions out loud.
2. **Non-functional targets:** initial load under 1s on 3G Fast, real-time badge under 2s, accessible keyboard navigation, offline mark-read queue, i18n.
3. **Architecture:** route-level lazy-loaded panel, shared notification store, WebSocket/SSE transport with polling fallback, service worker for caching shell and queued mutations, component breakdown (Badge → List → Item → EmptyState).
4. **API and data model:** \`GET /notifications?cursor=\` returning \`{ items, nextCursor }\`, \`PATCH /notifications/:id/read\`, event payload shape, client-side normalization keyed by id, optimistic updates with rollback.
5. **Deep dive:** live updates — connection lifecycle, reconnect with jitter, unread count reconciliation after reconnect, deduping events against fetched pages, tab visibility throttling.
6. **Trade-offs and metrics:** SSE versus WebSocket, polling interval, optimistic versus pessimistic updates, monitor unread accuracy, p75 render time, reconnect rate.

## Focus areas and sample trade-offs

| Decision | Option A | Option B | How to choose |
|---|---|---|---|
| Data transport | REST polling | SSE / WebSocket | Update frequency and bidirectionality |
| State location | Local component state | Normalized global store + server cache | Sharing, offline, optimistic updates |
| Rendering | Client-side | SSR / streaming | SEO, TTFB, auth personalization |
| Mutation UX | Optimistic | Pessimistic | Rollback cost versus perceived speed |
| Delivery | Monolith SPA | Micro-frontends | Team autonomy versus complexity |

## Common pitfalls

- Jumping straight to a diagram without clarifying users, scale, or constraints.
- Naming technologies ("I'd use Redux and Redis") without tying them to requirements.
- Ignoring failure states: offline, slow network, partial failures, retries, and empty/error/loading UI.
- Forgetting accessibility, i18n, analytics, and security until the end.
- Treating the interviewer's hints as interruptions rather than signals about what to deep-dive.

## Best practices

- Restate requirements and assumptions in a short list before designing.
- Draw the component tree and data flow; label where state lives and who owns each piece.
- Make one or two deep dives genuinely deep: concrete API shapes, cache keys, edge cases.
- Call out what you would measure and what you would cut if time or budget were constrained.
- Close with open risks and next steps, showing you can prioritize.

## Interview soundbite

**A strong frontend system design answer is a guided tour: clarify constraints, draw the architecture and data flow, go deep on the risky parts, and justify every trade-off against user experience.**`,
        code: `// Lightweight design brief you fill in during the interview (or a real RFC)
type DesignBrief = {
  problem: string;
  users: { persona: string; device: string; scale: string }[];
  functional: string[];       // list, filter, mark read, live badge
  nonFunctional: {
    performance: { lcpMs: number; inpMs: number };
    availability: "offline-tolerant" | "online-only";
    accessibility: "WCAG 2.2 AA";
    security: string[];
  };
  api: {
    list: "GET /notifications?cursor=&limit=";
    mutate: "PATCH /notifications/:id/read";
    stream: "SSE /notifications/stream" | "WebSocket /ws";
  };
  stateOwnership: Record<"serverCache" | "ui" | "url" | "form", string[]>;
  tradeoffs: { decision: string; chosen: string; rejected: string; reason: string }[];
};

// Example decision log entry
const decisions: DesignBrief["tradeoffs"] = [
  {
    decision: "Live updates transport",
    chosen: "SSE with polling fallback",
    rejected: "WebSocket",
    reason: "One-way server push, simpler infra, browser auto-reconnect",
  },
];`,
        codeLanguage: "typescript",
        explanation: "A structured framework — requirements, architecture, data flow, deep dives, and trade-offs — keeps a system design interview focused on justified decisions rather than buzzwords.",
        followUpQuestions: [
          "How would your design change if requirements shifted from 10k to 10M daily users?",
          "Which part of the architecture would you build first, and how would you validate it?",
          "What non-functional requirements do frontend candidates most often forget?",
        ],
      },
      {
        id: "fe-design-infinite-feed",
        question: "Design an infinite-scroll social feed. Cover data fetching, virtualization, scroll restoration, and accessibility.",
        answer: `Build the feed around **cursor-based pagination**, a **normalized client cache keyed by post id**, and a **windowed list (virtualization)** that renders only visible rows plus overscan. Trigger page loads with an \`IntersectionObserver\` sentinel near the bottom, dedupe incoming posts, reserve media dimensions, and keep item keys stable. For accessibility and reliability, offer an explicit "Load more" button as a fallback, manage focus sensibly, and restore scroll using cursor plus anchor state.

## Requirements and API contract

Clarify scope: vertical feed of mixed posts (text, image, video), likes, comments count, optimistic reactions, deep-link to a post, back-navigation preserving position, and mobile-first performance. Target p75 LCP under 2.5s and smooth 60fps scrolling on mid-tier phones.

The API should return \`{ items: Post[], nextCursor: string | null }\` from \`GET /feed?cursor=&limit=20\`. Cursors (for example an opaque encoding of sort key plus id) are stable under new inserts, unlike \`offset\` which duplicates or skips items when new posts arrive. ETags or short \`Cache-Control\` help on refetch.

## Architecture and data flow

- **Presentation:** virtualized list with measured row heights; media card lazy-loads images with fixed aspect ratio; skeleton rows during fetch.
- **State:** normalized cache \`postsById\`, ordered feed pages, per-post interaction state, request status, and a cursor. Libraries like TanStack Query's \`useInfiniteQuery\` or Relay connections handle much of this.
- **Fetching:** sentinel \`IntersectionObserver\` with \`rootMargin\` of 1–2 viewports triggers next-page fetch; guard with \`isFetchingNextPage\` to prevent duplicate requests. Pause fetching in background tabs and on slow networks if needed.
- **Virtualization:** window or \`@tanstack/react-virtual\`; overscan a few rows; measure dynamic heights and cache them so scrollbar size is stable. For media, set \`aspect-ratio\` before load so measured height doesn't jump.
- **Scroll restoration:** on navigating to a post and back, restore scroll position from the cached feed pages and anchor post id, not by refetching from page 1. Persist lightweight state in history or a cache keyed by feed identity.

## Trade-offs

| Concern | Infinite scroll | Explicit "Load more" |
|---|---|---|
| Discovery / engagement | High, frictionless | Lower |
| Accessibility | Harder (no clear end, focus jumps) | Better landmarks and control |
| Footer reachability | Footer often unreachable | Footer always reachable |
| Performance | Must virtualize/bound DOM | Simpler pagination |
| Recovery | Hard to restore position | Easy with page state |

## Common pitfalls

- Offset pagination causing duplicates and skipped posts as new content arrives.
- Unbounded DOM growth; rendering thousands of posts until memory or scroll jank forces a rewrite.
- Triggering duplicate requests because the sentinel fires while loading or after layout shifts.
- Losing scroll position on back navigation, or restoring to a different item after reordering.
- Missing loading, empty, and error-with-retry states; a failing page silently stops the feed.

## Best practices

- Use cursor pagination and normalize entities by id; reconcile optimistic reactions via mutation responses.
- Keep keys as post ids (not index), memoize row components, and avoid inline heavy re-renders in rows.
- Load media lazily with reserved space and prefetch the next page slightly before the user reaches the end.
- Include a semantic list structure, a "Load more" fallback, status announcements via \`aria-live\`, and keyboard-accessible action buttons.
- Cap cached pages in memory for very long sessions and measure p75 INP during scroll.

## Interview soundbite

**An infinite feed is cursor pagination plus a normalized cache plus virtualization: stable cursors prevent duplicates, a windowed list keeps DOM cost flat, and explicit scroll restoration plus a load-more fallback keep it usable and accessible.**`,
        code: `// Cursor-based infinite feed with IntersectionObserver and request guard
import { useCallback, useEffect, useRef, useState } from "react";

export function useInfiniteFeed(fetchPage: (cursor?: string) => Promise<FeedPage>) {
  const [pages, setPages] = useState<FeedPage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const loadingRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const cursor = pages.at(-1)?.nextCursor ?? undefined;
  const hasMore = pages.length === 0 || Boolean(cursor);

  const loadNext = useCallback(async () => {
    if (loadingRef.current || !hasMore) return;
    loadingRef.current = true;
    setLoading(true);
    setError(null);
    try {
      const next = await fetchPage(cursor);
      setPages((current) => [...current, next]);
    } catch (err) {
      setError(err as Error);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [cursor, fetchPage, hasMore]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => entries[0]?.isIntersecting && void loadNext(),
      { rootMargin: "1200px 0px" } // prefetch ~1.5 viewports early
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loadNext]);

  return { posts: pages.flatMap((p) => p.items), sentinelRef, loading, error, loadNext };
}`,
        codeLanguage: "typescript",
        explanation: "Infinite feeds need stable cursor pagination, virtualized rendering, normalized caching, and deliberate accessibility and scroll-restoration handling.",
        followUpQuestions: [
          "How would you deduplicate posts if the same item appears in two pages due to ranking changes?",
          "How would you keep scroll position stable when images above the viewport finish loading?",
          "What changes if the feed includes auto-playing videos?",
        ],
      },
      {
        id: "fe-design-autocomplete",
        question: "Design an autocomplete/typeahead search box. Cover debouncing, cancellation, caching, and keyboard accessibility.",
        answer: `An autocomplete is a **controlled input plus an asynchronous suggestion pipeline**: on each keystroke, normalize the query, debounce briefly, cancel any in-flight request for a stale query, consult a client cache, fetch suggestions from the server (or a local index for small datasets), and render them with full keyboard and screen-reader support. The hard parts are **race conditions**, **perceived latency**, and **accessibility** — not the API call itself.

## Requirements and API

Clarify: search-as-you-type for products or docs, minimum query length (usually 2–3 characters), latency target under 150ms after debounce on fast networks, recent searches, highlighted matches, and mobile keyboard behavior. The endpoint \`GET /suggest?q=&limit=8\` returns ranked \`{ id, label, category, score }\` items; optionally accept an \`AbortSignal\` on the client. For small static datasets (few thousand items) a client-side prefix trie or prebuilt index can answer instantly and cut server load.

## Walkthrough of a keystroke

1. User types \`rea\` → \`onChange\` updates input immediately and schedules a debounced fetch (150–250ms). Show cached or recent suggestions instantly if available so the UI never looks dead.
2. Normalize the query (trim, lowercase, maybe diacritics fold), check an LRU/TTL cache keyed by normalized query. Cache hits render synchronously.
3. On cache miss, abort the previous \`AbortController\` request, create a new one, and record a monotonically increasing request id. When the response arrives, ignore it if its id is not the latest — aborting alone does not prevent every late response.
4. Render states: idle (recent/popular), loading (subtle spinner that doesn't shift layout), results with match highlighting, empty state ("No results for X"), error with retry.
5. Keyboard: \`ArrowDown\`/\`ArrowUp\` move active option, \`Enter\` selects, \`Escape\` closes the listbox, \`Tab\` commits or moves focus predictably. Hide the list on blur without preventing option clicks.
6. Accessibility: use \`role="combobox"\` with \`aria-expanded\`, \`aria-controls\`, \`aria-activedescendant\`, and \`role="listbox"\`/\`role="option"\` ids; announce result counts via \`aria-live="polite"\`.
7. Prefetch on focus if the first suggestions are predictable; measure selection rate and time-to-suggestion.

## Client vs server trade-offs

| Approach | Latency | Freshness / scale | Best for |
|---|---|---|---|
| Client trie/index | Instant after load | Stale, limited size | Small static lists |
| Debounced server query | Network-bound | Fresh, scalable | Catalogs, search APIs |
| Hybrid (cache + server) | Fast repeat queries | Fresh misses | Most production search boxes |
| Prefetched top results | Instant first open | Only popular queries | High-traffic search |

## Common pitfalls

- No debouncing or cancellation: every keystroke hits the API and out-of-order responses overwrite newer results.
- Debouncing too long (400ms+), making typing feel laggy; 150–250ms is usually a better start.
- Highlighting by injecting raw HTML, creating an XSS hole; highlight by splitting text nodes safely.
- Breaking keyboard and screen-reader use: non-focusable options, missing ARIA combobox relationships, or closing on blur before a click registers.
- Layout shift when loading or error rows appear; reserve height or overlay the dropdown.

## Best practices

- Debounce input, cancel stale work, and guard responses with a request id; cache normalized queries in an LRU with a short TTL and invalidate on submit.
- Keep the input responsive: render previous results dimmed while new ones load instead of flashing empty states.
- Sanitize and render suggestions as text nodes; wrap matched substrings in \`<mark>\` via structured parts.
- Test with keyboard only and a screen reader; verify \`aria-activedescendant\` updates correctly.
- Handle IME composition: don't fire searches mid-composition (\`compositionstart\`/\`compositionend\`).

## Interview soundbite

**Autocomplete is debounce plus abort plus cache, wrapped in an accessible combobox: cancel stale requests, render instant cached feedback, and make keyboard and screen-reader navigation first-class.**`,
        code: `// Accessible autocomplete hook: debounce, abort stale requests, cache, guard races
import { useEffect, useRef, useState } from "react";

const cache = new Map<string, Suggestion[]>();

export function useSuggestions(query: string, fetcher: (q: string, signal: AbortSignal) => Promise<Suggestion[]>) {
  const [items, setItems] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const requestId = useRef(0);

  useEffect(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) {
      setItems([]);
      setLoading(false);
      return;
    }
    if (cache.has(q)) {
      setItems(cache.get(q)!);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const id = ++requestId.current;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const results = await fetcher(q, controller.signal);
        if (id !== requestId.current) return; // stale response: ignore
        cache.set(q, results);
        if (cache.size > 100) cache.delete(cache.keys().next().value!);
        setItems(results);
      } catch (err) {
        if ((err as Error).name !== "AbortError" && id === requestId.current) setItems([]);
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, fetcher]);

  return { items, loading };
}`,
        codeLanguage: "typescript",
        explanation: "Reliable autocomplete hinges on debouncing, cancelling and ignoring stale responses, caching, and implementing the ARIA combobox pattern correctly.",
        followUpQuestions: [
          "How would you design the backend ranking for suggestions, and what signals would you use?",
          "How do you handle IME composition in languages like Japanese or Chinese?",
          "When would a client-side trie or Web Worker search be preferable to a server API?",
        ],
      },
      {
        id: "fe-design-file-uploader",
        question: "Design a file uploader that supports large files, resumable uploads, progress, and retries.",
        answer: `For large files, don't push one giant request through your app server. Use **multipart, resumable uploads directly to object storage** (S3 multipart, GCS resumable uploads, or a protocol like tus): initialize an upload session with the backend, slice the file into fixed-size parts on the client, upload parts with bounded concurrency using presigned URLs, retry failed parts with backoff, query uploaded parts on resume, then finalize the upload server-side. Show per-file and overall progress from part completion plus in-flight bytes, and keep the UI responsive by reading chunks lazily.

## Requirements and protocol

Clarify file size limits, pause/resume across page reloads, parallel files, network flakiness, auth, virus scanning, and progress/ETA accuracy. A solid protocol:

1. **Init:** \`POST /uploads\` with filename, size, content type, and optional checksum → \`{ uploadId, partSize, parts: [{ partNumber, url }] }\` (presigned URLs or a single endpoint).
2. **Upload parts:** \`PUT\` each chunk to its URL; object storage returns an \`ETag\`. Persist \`{ uploadId, partNumber, etag }\` server-side or in the final complete call.
3. **Resume:** \`GET /uploads/:id\` returns completed part numbers so the client skips them after a reload or crash. The browser can only re-read the file if the user re-selects it (or use the File System Access API / persisted handle where supported), so store file metadata plus completed parts, then ask for the file again.
4. **Complete:** \`POST /uploads/:id/complete\` with part list and ETags; the server verifies, assembles, and kicks off scanning.
5. **Abort:** \`DELETE /uploads/:id\` cleans up parts.

## Client architecture walkthrough

- **File queue:** validate type and size immediately (magic bytes server-side too), show per-file status: queued, hashing, uploading, paused, retrying, done, failed, cancelled.
- **Chunking:** \`file.slice(start, end)\` produces Blobs lazily; part sizes around 5–10MB balance retry cost and request overhead. Don't read the whole file into memory.
- **Concurrency:** a pool of 3–4 parallel part uploads prevents saturating mobile bandwidth and starving UI requests. Track bytes uploaded for smooth progress rather than per-part jumps.
- **Retries:** retry network errors and 5xx/429 with exponential backoff plus jitter; respect \`Retry-After\`. Do not retry 4xx validation errors blindly. Use idempotent part uploads (same part number).
- **Progress with fetch:** \`fetch\` lacks upload progress; use \`XMLHttpRequest\` with \`upload.onprogress\` or send smaller parts so completion granularity is enough. Throttle progress state updates to animation frames.
- **UX:** client-side image preview, pause/resume/cancel, retry per file, remaining time estimate, drag-and-drop, and accessible status announcements.

## Trade-offs

| Strategy | Complexity | Resumability | Best for |
|---|---|---|---|
| Single \`POST\` multipart | Low | None | Small files (< 5–10MB) |
| Chunked to app server | Medium | Yes, if server supports | Controlled backend storage |
| Presigned multipart direct to storage | Medium–high | Yes, part-level | Large files, scale, lower server cost |
| tus / resumable protocol | Medium (adopt library) | Yes, offset-based | Cross-storage standardized uploads |

## Common pitfalls

- Claiming resume works but losing file access after reload without re-prompting for the file.
- Unbounded parallel chunks saturating the connection and making the app feel frozen.
- Progress based only on completed parts, so a slow 8MB part looks stuck at the same percentage.
- CORS misconfiguration on presigned URLs (missing \`ETag\` in \`Access-Control-Expose-Headers\`).
- Skipping server-side validation, size enforcement, and checksum verification; never trust client-supplied content type.

## Best practices

- Use presigned multipart uploads with short-lived URLs tied to user auth and upload id.
- Persist upload session state (and resumable file handle where supported) in IndexedDB keyed by upload id.
- Retry with jitter, cap concurrency, and back off when the browser reports \`navigator.connection.saveData\` or slow links.
- Clean up abandoned uploads with lifecycle rules; announce status changes with \`aria-live\`.
- Compute checksums for integrity when files are sensitive, in a Web Worker if hashing is heavy.

## Interview soundbite

**Large uploads are a state machine: init a session, stream sliced parts to storage with bounded concurrency and retries, persist completed parts for resume, then finalize — while the UI reports smooth progress and recoverable errors.**`,
        code: `// Resumable chunked uploader with bounded concurrency and retry/backoff
export async function uploadFile(file: File, api: UploadApi, onProgress: (pct: number) => void) {
  const session = await api.initUpload({ name: file.name, size: file.size, type: file.type });
  const { uploadId, partSize } = session;
  const totalParts = Math.ceil(file.size / partSize);
  const done = new Set<number>((await api.getStatus(uploadId)).completedParts);
  let uploadedBytes = done.size * partSize;

  async function uploadPart(partNumber: number): Promise<void> {
    const start = (partNumber - 1) * partSize;
    const blob = file.slice(start, Math.min(start + partSize, file.size));
    const url = await api.getPartUrl(uploadId, partNumber, blob.size);
    const etag = await putWithRetry(url, blob, (loaded) => {
      onProgress(Math.min(99, Math.round(((uploadedBytes + loaded) / file.size) * 100)));
    });
    await api.recordPart(uploadId, partNumber, etag);
    done.add(partNumber);
    uploadedBytes += blob.size;
    onProgress(Math.min(99, Math.round((uploadedBytes / file.size) * 100)));
  }

  const queue = Array.from({ length: totalParts }, (_, i) => i + 1).filter((n) => !done.has(n));
  const workers = Array.from({ length: 3 }, async () => {
    while (queue.length) await uploadPart(queue.shift()!);
  });
  await Promise.all(workers);
  await api.completeUpload(uploadId, [...done].sort((a, b) => a - b));
  onProgress(100);
}

async function putWithRetry(url: string, blob: Blob, onBytes: (n: number) => void, attempt = 0): Promise<string> {
  try {
    return await xhrPut(url, blob, onBytes);
  } catch (err) {
    if (attempt >= 4) throw err;
    const delay = Math.min(8000, 500 * 2 ** attempt) * (0.5 + Math.random());
    await new Promise((resolve) => setTimeout(resolve, delay));
    return putWithRetry(url, blob, onBytes, attempt + 1);
  }
}`,
        codeLanguage: "typescript",
        explanation: "Resumable uploading is achieved by persisting part-level progress, streaming sliced chunks to presigned storage URLs with bounded concurrency, and retrying resiliently.",
        followUpQuestions: [
          "How would you verify file integrity end-to-end and where would hashing happen without blocking the UI?",
          "What changes if uploads must work offline and resume when connectivity returns?",
          "Why do presigned multipart uploads scale better than proxying file bytes through your API servers?",
        ],
      },
      {
        id: "fe-design-realtime-chat",
        question: "Design a real-time chat application. How do you handle message delivery, ordering, presence, and reconnection?",
        answer: `A production chat system combines an optimistic local model with a reliable delivery protocol over WebSockets. The client sends messages with a **client-generated id and idempotency key**, renders them optimistically as "sending", and marks them delivered when the server acknowledges with a canonical **server sequence id/timestamp**. The server persists messages, fans them out to conversation members through a pub/sub layer across WebSocket gateway instances, and clients **catch up missed messages by cursor** after any reconnect. Presence and typing indicators are ephemeral, heartbeated state — never stored as durable truth.

## Architecture

- **Client:** local message store per conversation, WebSocket transport with heartbeat and exponential-backoff reconnect, offline outbox in IndexedDB, optimistic UI, dedupe by client and server ids, virtualized message list, background/foreground handling.
- **Gateway:** authenticates at connection (short-lived token or cookie), maps user → socket, handles rate limits, orders and validates frames, pushes events from pub/sub.
- **Pub/Sub backplane:** Redis Streams, NATS, or Kafka fan-out so any gateway can deliver to a user connected elsewhere.
- **Storage:** message table keyed by conversation and monotonically increasing sequence; attachments in object storage; read receipts/last-read cursors; optional full-text index.
- **Push:** Web Push/APNs for offline users, triggered when delivery receipts indicate the user isn't connected.

## Delivery, ordering, and reconnection walkthrough

1. Alice sends "Hi" with \`clientId = uuid\`, renders it locally as pending.
2. Gateway receives it, validates membership, assigns conversation \`seq\` (or ULID with server timestamp), persists, publishes \`message.created\`, and ACKs Alice with \`{ clientId, serverId, seq }\`. Idempotency key prevents duplicates on retry.
3. Gateway pushes to Bob if online; Bob's client inserts by sequence and sends a delivery receipt. Missed messages are fetched with \`GET /conversations/:id/messages?afterSeq=\` on reconnect or scroll-back.
4. On disconnect, Alice's client reconnects with jitter, re-authenticates, requests missed events \`afterSeq=lastSeen\`, and flushes its outbox in order. Server dedupes retried sends by idempotency key.
5. Presence: clients send heartbeat pings every 20–30s; server marks online with TTL (for example 60s), broadcasts changes, and clears on graceful close. Typing events are throttled, expire quickly, and are dropped when offline.
6. Read receipts: store per-user last-read sequence; broadcast batched receipts to avoid chatty storms.

## Delivery semantics trade-offs

| Concern | Approach | Trade-off |
|---|---|---|
| Ordering | Per-conversation server sequence | Global ordering costly and unnecessary |
| Reliability | At-least-once + idempotency + dedupe | Occasional duplicates need client filtering |
| Offline send | IndexedDB outbox, flush on reconnect | Conflict UX for edits/deletes |
| Presence | Heartbeat + TTL, approximate | False offline/online on network blips |
| Catch-up | Cursor (\`afterSeq\`) fetch | Requires retaining event/message history |
| Transport | WebSocket primary, SSE/polling fallback | More complex client transport layer |

## Common pitfalls

- Trusting client timestamps for ordering; clocks skew and messages arrive out of order.
- Assuming WebSockets stay connected; mobile networks drop sockets silently, so heartbeats and reconnect logic are mandatory.
- Losing messages during reconnect by only relying on live events; always implement catch-up by cursor.
- Re-rendering the whole conversation for every event; update normalized per-message state and virtualize long histories.
- Rendering message content as HTML without sanitization, opening stored XSS across every participant.

## Best practices

- Use client ids for optimistic UI, server ids for truth, and dedupe both paths.
- Acknowledge, retry, and expire outgoing messages with visible status (sending, sent, delivered, failed).
- Keep presence and typing ephemeral with TTLs; batch read receipts; throttle UI updates.
- Authenticate every WS connection, authorize per conversation on every action, sanitize message content, and rate-limit sends.
- Load older messages via cursor pagination, virtualize the list, and anchor scroll on prepend.

## Interview soundbite

**Reliable chat is optimistic UI plus a sequence-ordered, idempotent server log, with WebSocket fan-out, cursor catch-up after reconnect, TTL-based presence, and sanitized rendering.**`,
        code: `// WebSocket chat transport: heartbeat, reconnect with catch-up, outbox, dedupe
export function createChatSocket({ url, token, onMessage, onStatus }: ChatSocketOptions) {
  let socket: WebSocket | null = null;
  let lastSeq = 0;
  let attempt = 0;
  let heartbeat: ReturnType<typeof setInterval> | undefined;
  const outbox = new Map<string, OutgoingMessage>(); // keyed by clientId

  function send(payload: unknown) {
    if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(payload));
  }

  function connect() {
    onStatus("connecting");
    socket = new WebSocket(url + "?token=" + encodeURIComponent(token));

    socket.onopen = () => {
      attempt = 0;
      onStatus("online");
      send({ type: "resume", afterSeq: lastSeq }); // catch up missed messages
      for (const msg of outbox.values()) send({ type: "message.send", ...msg });
      heartbeat = setInterval(() => send({ type: "ping" }), 25000);
    };

    socket.onmessage = (event) => {
      const frame = JSON.parse(event.data);
      if (frame.type === "message.created") {
        lastSeq = Math.max(lastSeq, frame.seq);
        if (frame.clientId) outbox.delete(frame.clientId); // ack clears outbox
        onMessage(frame);
      }
    };

    socket.onclose = () => {
      clearInterval(heartbeat);
      onStatus("offline");
      const delay = Math.min(15000, 500 * 2 ** attempt++) * (0.5 + Math.random());
      setTimeout(connect, delay);
    };
  }

  function queueMessage(conversationId: string, body: string) {
    const clientId = crypto.randomUUID();
    const msg = { clientId, conversationId, body, sentAt: Date.now() };
    outbox.set(clientId, msg);
    send({ type: "message.send", ...msg });
    return clientId;
  }

  connect();
  return { queueMessage, close: () => socket?.close() };
}`,
        codeLanguage: "typescript",
        explanation: "Real-time chat reliability comes from server-assigned ordering, idempotent optimistic sends, cursor-based catch-up on reconnect, and ephemeral TTL-driven presence.",
        followUpQuestions: [
          "How would you scale WebSocket gateways to millions of concurrent connections?",
          "How do you support editing, deleting, and reactions without breaking ordering or offline clients?",
          "What is the difference between delivery receipts and read receipts in terms of storage and traffic?",
        ],
      },
      {
        id: "fe-design-component-library",
        question: "How would you design a scalable component library or design system? Where do micro-frontends fit?",
        answer: `A scalable design system is a **layered product**: design tokens at the base, accessible headless primitives above them, opinionated components, then patterns and page templates, all documented, tested, versioned, and distributed as tree-shakeable packages. Micro-frontends are an **organizational scaling technique** for independent deployment, not a UI consistency tool — in fact they make consistency harder, so a shared design system is what keeps separately deployed apps coherent. Start with modular architecture and split into micro-frontends only when team autonomy and release cadence genuinely demand it.

## Design system layers

1. **Tokens:** single source of truth for color, spacing, typography, radius, shadows, motion, and breakpoints, exported as CSS custom properties, JSON, and platform formats (Style Dictionary). Theming (light/dark, brand) becomes token overrides.
2. **Primitives:** accessible behavior without opinions — focus management, dialogs, popovers, comboboxes. Use proven headless libraries (Radix, React Aria, Headless UI) instead of rebuilding focus traps.
3. **Components:** visual and behavioral composition (Button, Input, Modal, Toast) using tokens and primitives, with typed props, variants via CVA or similar, forwardRef, and documented states.
4. **Patterns/templates:** Form layouts, data tables with empty/error/loading states, page shells, and content guidelines.
5. **Documentation and governance:** Storybook or docs site with usage, do/don't examples, accessibility notes, contribution process, and adoption metrics.

## Example walkthrough: shipping a Button change

- A designer updates the primary color token in the token package.
- CI builds CSS variables and platform outputs, runs Chromium visual regression snapshots and axe accessibility tests, and publishes a semver release with changelog.
- Consuming apps update the token package or design-system package; a breaking API change (renaming a prop) ships as a major version with a codemod.
- The component uses \`forwardRef\`, renders a real \`<button>\` (or \`asChild\` for links), exposes \`variant\`/\`size\` props, and never hard-codes hex values.
- Tree shaking matters: ESM exports, \`"sideEffects": false\`, per-component entry points, and CSS that is either imported per component or compiled with the consumer's build.

## Micro-frontends: fit and trade-offs

Micro-frontends let teams own vertical slices deployed independently. Composition options:

| Approach | Isolation | Consistency | Complexity | Best for |
|---|---|---|---|---|
| Module Federation / ESM runtime | Medium, shared React risk | Needs shared design system | High | Large orgs with independent web apps |
| iframes | Strong | Hard to theme/embed | Medium (messaging) | Untrusted or legacy apps |
| Web Components | Medium (shadow DOM) | Theming via CSS vars | Medium | Cross-framework widgets |
| Server/edge composition (SSR fragments) | Low runtime coupling | Easier via shared layouts | Medium | Content-heavy sites, islands |

Costs: duplicated dependencies bloating bundles, version skew of shared libraries (React singletons), inconsistent UX, harder end-to-end testing, and cross-app auth/routing complexity. Mitigate with shared singletons via import maps/module federation, a strict shared design system, contract tests, and clear ownership of shell concerns (routing, auth, analytics, error boundaries).

## Common pitfalls

- Building components without accessibility tests, then retrofitting ARIA and focus behavior.
- Hard-coded visual values that bypass tokens, making theming and rebrands painful.
- Publishing one giant bundle so every app pays for every component.
- Breaking changes without migration guides or codemods; consumers pin old versions forever.
- Adopting micro-frontends for a small team, adding distributed-system complexity without the organizational need.

## Best practices

- Treat the design system as a versioned product with an owner, contribution guide, and deprecation policy.
- Test behavior with Testing Library, accessibility with axe, visuals with Playwright/Chromatic, and interactions in Storybook.
- Enforce token usage with lint rules; document every component state; provide TypeScript types.
- Choose composition boundaries by business domain, keep the shell thin, and share the design system and auth across remotes.
- Measure adoption and bundle impact; make the paved road the easiest path.

## Interview soundbite

**A design system scales through layers — tokens, accessible primitives, opinionated components, documented patterns — while micro-frontends trade runtime consistency for independent deploys and only pay off at organizational scale.**`,
        code: `// Token-driven, accessible Button primitive with variants (CVA + forwardRef)
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";

const button = cva(
  "inline-flex items-center justify-center font-medium rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)] disabled:opacity-50 disabled:pointer-events-none",
  {
    variants: {
      variant: {
        primary: "bg-[var(--color-primary)] text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]",
        secondary: "bg-[var(--color-surface)] text-[var(--color-text)] border border-[var(--color-border)]",
        ghost: "bg-transparent text-[var(--color-text)] hover:bg-[var(--color-surface-hover)]",
      },
      size: {
        sm: "h-8 px-[var(--space-3)] text-sm",
        md: "h-10 px-[var(--space-4)] text-base",
        lg: "h-12 px-[var(--space-5)] text-lg",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof button> {
  isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant, size, isLoading, disabled, children, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      className={button({ variant, size, className })}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...props}
    >
      {isLoading ? "Loading…" : children}
    </button>
  );
});`,
        codeLanguage: "tsx",
        explanation: "Design systems scale through tokens, accessible primitives, composable components, and governance; micro-frontends are an organizational trade-off that relies on that shared foundation.",
        followUpQuestions: [
          "How would you version and roll out a breaking change in a widely used component?",
          "When would you choose Module Federation over iframes or web components?",
          "How do you keep bundle sizes small when a component library has 80 components?",
        ],
      },
    ],
  },
];

export const feMetaSystemDesign: Record<string, FrontendQuestionMeta> = {
  "fe-system-design-framework": {
    slug: "frontend-system-design-framework",
    difficulty: "easy",
    priority: "very-high",
    tags: ["system-design", "interview", "architecture", "framework", "trade-offs"],
    relatedQuestionIds: ["fe-design-infinite-feed", "fe-design-autocomplete", "fe-design-component-library"],
    estimatedReadMinutes: 5,
  },
  "fe-design-infinite-feed": {
    slug: "design-infinite-scroll-feed",
    difficulty: "hard",
    priority: "very-high",
    tags: ["system-design", "infinite-scroll", "virtualization", "pagination", "accessibility"],
    relatedQuestionIds: ["fe-system-design-framework", "fe-core-web-vitals", "fe-design-realtime-chat"],
    estimatedReadMinutes: 7,
  },
  "fe-design-autocomplete": {
    slug: "design-autocomplete-typeahead",
    difficulty: "medium",
    priority: "medium",
    tags: ["system-design", "autocomplete", "debounce", "accessibility", "caching"],
    relatedQuestionIds: ["fe-system-design-framework", "fe-rendering-long-tasks", "fe-design-infinite-feed"],
    estimatedReadMinutes: 6,
  },
  "fe-design-file-uploader": {
    slug: "design-resumable-file-uploader",
    difficulty: "hard",
    priority: "medium",
    tags: ["system-design", "file-upload", "resumable", "multipart", "retries"],
    relatedQuestionIds: ["fe-system-design-framework", "fe-design-realtime-chat", "fe-design-component-library"],
    estimatedReadMinutes: 7,
  },
  "fe-design-realtime-chat": {
    slug: "design-realtime-chat",
    difficulty: "hard",
    priority: "high",
    tags: ["system-design", "websockets", "realtime", "presence", "offline"],
    relatedQuestionIds: ["fe-rest-graphql-websockets-sse", "fe-system-design-framework", "fe-design-infinite-feed"],
    estimatedReadMinutes: 7,
    frontendVersions: ["WebSockets", "Web Push"],
  },
  "fe-design-component-library": {
    slug: "design-system-component-library-micro-frontends",
    difficulty: "easy",
    priority: "medium",
    tags: ["design-system", "component-library", "micro-frontends", "tokens", "accessibility"],
    relatedQuestionIds: ["fe-system-design-framework", "fe-js-bundle-optimization", "fe-design-autocomplete"],
    estimatedReadMinutes: 6,
  },
};

export const feVisualizationsSystemDesign: Record<string, Diagram> = {
  "fe-system-design-framework": {
    type: "flow",
    title: "Frontend System Design Interview Flow",
    direction: "horizontal",
    data: [
      { label: "1. Clarify\nUsers, scope, scale", color: "primary", children: [{ label: "Functional requirements" }, { label: "Assumptions stated aloud" }] },
      { label: "2. Non-functional\nBudgets + constraints", color: "info", children: [{ label: "Performance, a11y, offline" }, { label: "Security, i18n" }] },
      { label: "3. Architecture\nComponents + data flow", color: "accent", children: [{ label: "Component tree" }, { label: "State ownership map" }] },
      { label: "4. API + model\nContracts and cache", color: "warning", children: [{ label: "Endpoints, pagination" }, { label: "Normalized entities" }] },
      { label: "5. Deep dive\nRisky areas", color: "success", children: [{ label: "Real-time, offline, perf" }, { label: "Failure + loading states" }] },
      { label: "6. Trade-offs\nMetrics + wrap-up", color: "muted", children: [{ label: "Decision log" }, { label: "What to measure" }] },
    ],
  },
  "fe-design-infinite-feed": {
    type: "layers",
    title: "Infinite Feed Frontend Architecture",
    data: [
      { label: "Presentation — Virtualized list + media cards", color: "primary", children: [{ label: "Windowed rows with overscan" }, { label: "Reserved aspect ratio, lazy images" }] },
      { label: "State — Normalized cache + feed pages", color: "info", children: [{ label: "postsById + ordered ids" }, { label: "Cursor, loading, error flags" }] },
      { label: "Data fetching — Cursor pagination", color: "accent", children: [{ label: "GET /feed?cursor=&limit=20" }, { label: "IntersectionObserver sentinel + request guard" }] },
      { label: "Resilience — Restore + fallback", color: "success", children: [{ label: "Scroll anchor by post id/history" }, { label: "Load more button + aria-live status" }] },
    ],
  },
  "fe-design-autocomplete": {
    type: "flow",
    title: "Autocomplete Keystroke Pipeline",
    direction: "horizontal",
    data: [
      { label: "Keystroke\nQuery changes", color: "primary", children: [{ label: "Controlled input" }, { label: "Skip during IME composition" }] },
      { label: "Normalize + cache\nTrim, lowercase, LRU", color: "info", children: [{ label: "Cache hit → instant render" }, { label: "TTL + size cap" }] },
      { label: "Debounce 180ms\nAbort previous request", color: "warning", children: [{ label: "AbortController" }, { label: "Request id race guard" }] },
      { label: "Fetch suggestions\nGET /suggest?q=", color: "accent", children: [{ label: "Ranked, limited to 8" }, { label: "Loading / empty / error states" }] },
      { label: "Accessible listbox\nKeyboard + ARIA", color: "success", children: [{ label: "Arrow keys, Enter, Escape" }, { label: "aria-activedescendant" }] },
    ],
  },
  "fe-design-file-uploader": {
    type: "flow",
    title: "Resumable Multipart Upload Protocol",
    direction: "horizontal",
    data: [
      { label: "1. Init upload\nPOST /uploads", color: "primary", children: [{ label: "Returns uploadId + partSize" }, { label: "Presigned part URLs" }] },
      { label: "2. Slice file\nfile.slice(start, end)", color: "info", children: [{ label: "Lazy Blob chunks" }, { label: "No full-file memory read" }] },
      { label: "3. Upload parts\n3 concurrent PUTs", color: "accent", children: [{ label: "Retry + backoff + jitter" }, { label: "Capture ETag per part" }] },
      { label: "4. Resume\nGET status after reload", color: "warning", children: [{ label: "Skip completed part numbers" }, { label: "Re-select file if handle lost" }] },
      { label: "5. Complete\nPOST /uploads/:id/complete", color: "success", children: [{ label: "Verify ETags + checksum" }, { label: "Server assembles + scans" }] },
    ],
  },
  "fe-design-realtime-chat": {
    type: "graph",
    title: "Real-Time Chat Delivery Architecture",
    data: {
      directed: true,
      highlightPath: ["alice", "gateway", "backplane", "bob"],
      nodes: [
        { id: "alice", label: "Alice client\nOptimistic UI + outbox", x: 8, y: 50, color: "primary" },
        { id: "gateway", label: "WebSocket gateway\nAuth, seq, rate limit", x: 34, y: 50, color: "info" },
        { id: "backplane", label: "Pub/Sub backplane\nRedis / NATS fan-out", x: 58, y: 24, color: "accent" },
        { id: "store", label: "Message store\nseq log + idempotency", x: 58, y: 76, color: "warning" },
        { id: "bob", label: "Bob client\nCatch-up afterSeq", x: 88, y: 24, color: "success" },
        { id: "push", label: "Push service\nOffline Web Push", x: 88, y: 76, color: "muted" },
      ],
      edges: [
        { from: "alice", to: "gateway", label: "send clientId" },
        { from: "gateway", to: "store", label: "persist + assign seq" },
        { from: "gateway", to: "backplane", label: "message.created" },
        { from: "backplane", to: "bob", label: "live push if online" },
        { from: "store", to: "push", label: "recipient offline" },
        { from: "bob", to: "gateway", label: "resume afterSeq on reconnect", color: "muted" },
      ],
    },
  },
  "fe-design-component-library": {
    type: "hierarchy",
    title: "Design System Layers and Micro-Frontend Consumption",
    data: [
      {
        label: "Design System\n— shared UI foundation",
        color: "primary",
        children: [
          { label: "Design tokens — color, spacing, type, motion, themes" },
          { label: "Headless primitives — accessible behavior and focus management" },
          { label: "Components — Button, Input, Modal with typed variants" },
          { label: "Patterns — forms, tables, page templates, content guidelines" },
          { label: "Governance — Storybook docs, visual + a11y tests, semver" },
        ],
      },
      {
        label: "Micro-Frontend Shell\n— routing, auth, analytics, error boundaries",
        color: "info",
        children: [
          { label: "Team A remote — independent deploy, consumes tokens" },
          { label: "Team B remote — independent deploy, consumes components" },
          { label: "Shared singletons — React, design system, auth via import map" },
        ],
      },
    ],
  },
};
