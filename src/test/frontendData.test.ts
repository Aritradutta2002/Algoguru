import { describe, expect, it } from "vitest";
import type {
  Diagram,
  DiagramBox,
  GraphDiagramData,
} from "@/data/recursionContent";
import {
  FRONTEND_TRACKS,
  getFrontendTrack,
  isFrontendTrackId,
} from "@/data/frontend/tracks";
import type { FrontendTrackId } from "@/data/frontend/types";
import {
  FRONTEND_TRACK_TOPICS,
  frontendInterviewTopics,
} from "@/data/frontendInterviewData";
import {
  FRONTEND_QUESTION_META,
  getFrontendQuestionDetailPath,
  getFrontendQuestionMeta,
  getFrontendQuestionSlug,
  getFrontendQuestionTrackId,
} from "@/data/frontendInterviewMetadata";
import { frontendVisualizations } from "@/data/frontendVisualizations";
import {
  frontendQuestionIndex,
  frontendTrackQuestionIndex,
  getAdjacentFrontendQuestions,
  getAllFrontendQuestions,
  getFrontendQuestionById,
  getFrontendQuestionBySlug,
  getFrontendQuestionsByTrack,
  getFrontendTotalQuestionCount,
  getFrontendTotalTopicCount,
} from "@/lib/frontendQuestionIndex";

const TRACK_PREFIX: Record<FrontendTrackId, string> = {
  javascript: "js-",
  angular: "ng-",
  react: "react-",
  "frontend-questions": "fe-",
};

const EXPECTED_TRACK_COUNTS: Record<FrontendTrackId, number> = {
  javascript: 36,
  angular: 32,
  react: 34,
  "frontend-questions": 38,
};

const DIFFICULTIES = new Set(["easy", "medium", "hard"]);
const PRIORITIES = new Set(["low", "medium", "high", "very-high"]);
const DIAGRAM_TYPES = new Set([
  "flow",
  "layers",
  "hierarchy",
  "table-visual",
  "graph",
]);

function collectBoxLabels(diagram: Diagram): string[] {
  const labels: string[] = [];
  const visit = (box: DiagramBox) => {
    labels.push(box.label);
    box.children?.forEach(visit);
  };
  (diagram.data as DiagramBox[]).forEach(visit);
  return labels;
}

function validateDiagram(diagram: Diagram, questionId: string) {
  expect(DIAGRAM_TYPES.has(diagram.type), `${questionId}: invalid type`).toBe(true);
  expect(diagram.title.trim().length, `${questionId}: empty title`).toBeGreaterThan(0);

  if (diagram.type === "graph") {
    const graph = diagram.data as GraphDiagramData;
    expect(Array.isArray(graph.nodes), `${questionId}: graph nodes`).toBe(true);
    expect(graph.nodes.length, `${questionId}: graph has nodes`).toBeGreaterThan(0);
    const nodeIds = new Set<string>();
    for (const node of graph.nodes) {
      expect(node.id.trim().length, `${questionId}: node id`).toBeGreaterThan(0);
      expect(nodeIds.has(node.id), `${questionId}: duplicate node ${node.id}`).toBe(false);
      nodeIds.add(node.id);
    }
    for (const edge of graph.edges ?? []) {
      expect(nodeIds.has(edge.from), `${questionId}: edge from ${edge.from}`).toBe(true);
      expect(nodeIds.has(edge.to), `${questionId}: edge to ${edge.to}`).toBe(true);
    }
    for (const id of graph.highlightPath ?? []) {
      expect(nodeIds.has(id), `${questionId}: highlight node ${id}`).toBe(true);
    }
    return;
  }

  const boxes = diagram.data as DiagramBox[];
  expect(Array.isArray(boxes), `${questionId}: boxes`).toBe(true);
  expect(boxes.length, `${questionId}: has boxes`).toBeGreaterThan(0);
  const labels = collectBoxLabels(diagram);
  for (const label of labels) {
    expect(label.trim().length, `${questionId}: empty label`).toBeGreaterThan(0);
  }
  expect(
    new Set(labels).size,
    `${questionId}: duplicate box labels (${labels.length - new Set(labels).size})`,
  ).toBe(labels.length);
}

describe("frontend interview tracks", () => {
  it("defines exactly four tracks with distinct routes", () => {
    expect(FRONTEND_TRACKS.map((track) => track.id)).toEqual([
      "javascript",
      "angular",
      "react",
      "frontend-questions",
    ]);
    const routes = FRONTEND_TRACKS.map((track) => track.route);
    expect(new Set(routes).size).toBe(4);
    expect(routes).toContain("/interview/frontend/javascript");
    expect(routes).toContain("/interview/frontend/angular");
    expect(routes).toContain("/interview/frontend/react");
    expect(routes).toContain("/interview/frontend/frontend-questions");
  });

  it("recognises valid track ids and rejects unknown ones", () => {
    expect(isFrontendTrackId("javascript")).toBe(true);
    expect(isFrontendTrackId("angular")).toBe(true);
    expect(isFrontendTrackId("react")).toBe(true);
    expect(isFrontendTrackId("frontend-questions")).toBe(true);
    expect(isFrontendTrackId("frontend")).toBe(false);
    expect(isFrontendTrackId("java")).toBe(false);
    expect(isFrontendTrackId(undefined)).toBe(false);
    expect(getFrontendTrack("react").title).toBe("React");
  });

  it("splits topics across the four tracks", () => {
    expect(Object.keys(FRONTEND_TRACK_TOPICS).sort()).toEqual(
      [...FRONTEND_TRACKS.map((track) => track.id)].sort(),
    );
    for (const track of FRONTEND_TRACKS) {
      const topics = FRONTEND_TRACK_TOPICS[track.id];
      expect(topics.length, `${track.id} topics`).toBeGreaterThanOrEqual(5);
      for (const topic of topics) {
        expect(topic.questions.length, `${topic.id} questions`).toBeGreaterThan(0);
      }
    }
    expect(frontendInterviewTopics.length).toBe(getFrontendTotalTopicCount());
  });
});

describe("frontend interview questions", () => {
  it("ships the planned number of questions per track", () => {
    const total = getFrontendTotalQuestionCount();
    expect(total).toBe(140);
    for (const track of FRONTEND_TRACKS) {
      expect(
        getFrontendQuestionsByTrack(track.id).length,
        `${track.id} count`,
      ).toBe(EXPECTED_TRACK_COUNTS[track.id]);
    }
    expect(frontendQuestionIndex).toHaveLength(total);
  });

  it("has globally unique ids and kebab-case slugs unique within each track", () => {
    const ids = new Set<string>();
    expect(getAllFrontendQuestions().length).toBe(frontendQuestionIndex.length);

    for (const track of FRONTEND_TRACKS) {
      const slugs = new Set<string>();
      for (const entry of frontendTrackQuestionIndex[track.id]) {
        const { id } = entry.question;
        expect(ids.has(id), `duplicate id ${id}`).toBe(false);
        ids.add(id);
        expect(id.startsWith(TRACK_PREFIX[track.id]), `${id} prefix`).toBe(true);
        expect(id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
        expect(slugs.has(entry.slug), `duplicate slug ${entry.slug}`).toBe(false);
        slugs.add(entry.slug);
        expect(entry.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
        expect(entry.slug.length).toBeLessThanOrEqual(80);
      }
    }
  });

  it("gives every question an in-depth markdown answer, code, takeaway and follow-ups", () => {
    for (const entry of getAllFrontendQuestions()) {
      const { question } = entry;
      const label = question.id;

      expect(question.question.trim().length, `${label} question`).toBeGreaterThan(10);

      const words = question.answer.trim().split(/\s+/).length;
      expect(words, `${label} answer depth (${words} words)`).toBeGreaterThanOrEqual(350);

      const sections = question.answer
        .split("\n")
        .filter((line) => /^##\s+\S/.test(line));
      expect(sections.length, `${label} markdown sections`).toBeGreaterThanOrEqual(4);

      // The first paragraph is the Quick Answer and must not be a heading.
      const firstBlock = question.answer.trim().split(/\n\n/)[0] ?? "";
      expect(firstBlock.startsWith("#"), `${label} quick answer heading`).toBe(false);

      expect(question.code?.trim().length ?? 0, `${label} code example`).toBeGreaterThan(40);
      expect(question.explanation.trim().length, `${label} explanation`).toBeGreaterThan(20);
      expect(question.followUpQuestions?.length ?? 0, `${label} follow-ups`).toBeGreaterThanOrEqual(3);
    }
  });

  it("gives every question complete metadata", () => {
    for (const entry of getAllFrontendQuestions()) {
      const { id } = entry.question;
      const meta = FRONTEND_QUESTION_META[id];
      expect(meta, `${id} metadata`).toBeDefined();
      expect(meta.slug?.trim().length ?? 0, `${id} explicit slug`).toBeGreaterThan(0);
      expect(DIFFICULTIES.has(meta.difficulty ?? ""), `${id} difficulty`).toBe(true);
      expect(PRIORITIES.has(meta.priority ?? ""), `${id} priority`).toBe(true);
      expect(meta.tags?.length ?? 0, `${id} tags`).toBeGreaterThanOrEqual(3);
      for (const tag of meta.tags ?? []) {
        expect(tag, `${id} tag case`).toBe(tag.toLowerCase());
      }
      expect(meta.estimatedReadMinutes ?? 0, `${id} read minutes`).toBeGreaterThan(0);
      expect(meta.relatedQuestionIds?.length ?? 0, `${id} related ids`).toBeGreaterThanOrEqual(2);
      for (const relatedId of meta.relatedQuestionIds ?? []) {
        expect(getFrontendQuestionById(relatedId), `${id} -> missing related ${relatedId}`).toBeDefined();
        expect(relatedId, `${id} self-related`).not.toBe(id);
      }
      expect(getFrontendQuestionSlug(entry.question)).toBe(entry.slug);
      expect(getFrontendQuestionMeta(id)).toEqual(meta);
      expect(getFrontendQuestionTrackId(id)).toBe(entry.trackId);
    }
  });

  it("has a valid visualisation for every question", () => {
    const visualizedIds = new Set<string>();
    for (const entry of getAllFrontendQuestions()) {
      const { id } = entry.question;
      const diagram = frontendVisualizations[id] as Diagram | undefined;
      expect(diagram, `${id} visualisation`).toBeDefined();
      if (!diagram) continue;
      validateDiagram(diagram, id);
      visualizedIds.add(id);
    }
    expect(visualizedIds.size).toBe(getFrontendTotalQuestionCount());
    // No orphaned visualisations pointing at questions that do not exist.
    expect(Object.keys(frontendVisualizations).sort()).toEqual(
      getAllFrontendQuestions()
        .map((entry) => entry.question.id)
        .sort(),
    );
  });

  it("mixes difficulty and priority across every track", () => {
    for (const track of FRONTEND_TRACKS) {
      const entries = getFrontendQuestionsByTrack(track.id);
      const difficulties = new Set(entries.map((entry) => entry.meta.difficulty));
      const priorities = new Set(entries.map((entry) => entry.meta.priority));
      for (const level of ["easy", "medium", "hard"]) {
        expect(difficulties.has(level as never), `${track.id} difficulty ${level}`).toBe(true);
      }
      expect(priorities.has("very-high"), `${track.id} very-high`).toBe(true);
    }
  });
});

describe("frontend question index", () => {
  it("resolves questions by track slug and by id", () => {
    for (const track of FRONTEND_TRACKS) {
      const entries = getFrontendQuestionsByTrack(track.id);
      for (const entry of entries) {
        expect(getFrontendQuestionBySlug(track.id, entry.slug)?.question.id).toBe(entry.question.id);
        expect(getFrontendQuestionById(entry.question.id)?.trackId).toBe(track.id);
      }
    }
  });

  it("builds nested detail routes from the owning track and slug", () => {
    for (const entry of getAllFrontendQuestions()) {
      expect(getFrontendQuestionDetailPath(entry.question)).toBe(
        `/interview/frontend/${entry.trackId}/${entry.slug}`,
      );
    }
    const first = getFrontendQuestionsByTrack("react")[0];
    expect(getFrontendQuestionDetailPath(first.question)).toMatch(
      /^\/interview\/frontend\/react\/[a-z0-9-]+$/,
    );
  });

  it("walks adjacent questions within the same track only", () => {
    const js = getFrontendQuestionsByTrack("javascript");
    expect(getAdjacentFrontendQuestions("javascript", js[0].question.id)).toEqual({
      previous: undefined,
      next: js[1],
    });
    expect(getAdjacentFrontendQuestions("javascript", js[1].question.id)).toEqual({
      previous: js[0],
      next: js[2],
    });
    const last = js[js.length - 1];
    expect(getAdjacentFrontendQuestions("javascript", last.question.id)).toEqual({
      previous: js[js.length - 2],
      next: undefined,
    });
    expect(getAdjacentFrontendQuestions("javascript", "missing-id")).toEqual({});
  });
});
