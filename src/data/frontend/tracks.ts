import type { FrontendTrackDefinition, FrontendTrackId } from "./types";

export const FRONTEND_TRACKS: readonly FrontendTrackDefinition[] = [
  {
    id: "javascript",
    title: "JavaScript",
    shortTitle: "JavaScript",
    description:
      "Language internals, scope and closures, objects and prototypes, the event loop, DOM APIs, and browser-side performance.",
    route: "/interview/frontend/javascript",
    icon: "JS",
    accent: "#facc15",
  },
  {
    id: "angular",
    title: "Angular",
    shortTitle: "Angular",
    description:
      "Standalone architecture, templates and signals, dependency injection, RxJS, routing, forms, change detection, and production performance.",
    route: "/interview/frontend/angular",
    icon: "NG",
    accent: "#ef4444",
  },
  {
    id: "react",
    title: "React",
    shortTitle: "React",
    description:
      "JSX and rendering, hooks and effects, reconciliation and Fiber, state architecture, concurrent features, SSR, and React 19 patterns.",
    route: "/interview/frontend/react",
    icon: "⚛",
    accent: "#38bdf8",
  },
  {
    id: "frontend-questions",
    title: "Frontend Interview Questions",
    shortTitle: "Frontend",
    description:
      "HTML and accessibility, CSS and layout, browser rendering, networking and security, Core Web Vitals, and frontend system design.",
    route: "/interview/frontend/frontend-questions",
    icon: "WEB",
    accent: "#a78bfa",
  },
] as const;

export const FRONTEND_TRACK_IDS: readonly FrontendTrackId[] = FRONTEND_TRACKS.map(
  (track) => track.id,
);

const TRACK_BY_ID = new Map<FrontendTrackId, FrontendTrackDefinition>(
  FRONTEND_TRACKS.map((track) => [track.id, track]),
);

export function isFrontendTrackId(
  value: string | undefined,
): value is FrontendTrackId {
  return (
    value === "javascript" ||
    value === "angular" ||
    value === "react" ||
    value === "frontend-questions"
  );
}

export function getFrontendTrack(
  id: FrontendTrackId,
): FrontendTrackDefinition {
  const track = TRACK_BY_ID.get(id);
  if (!track) {
    throw new Error(`Unknown frontend track: ${id}`);
  }
  return track;
}
