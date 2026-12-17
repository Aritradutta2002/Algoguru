import { describe, expect, it } from "vitest";
import { FRONTEND_TRACKS } from "@/data/frontend/tracks";
import { getFrontendQuestionDetailPath } from "@/data/frontendInterviewMetadata";
import { getAllFrontendQuestions } from "@/lib/frontendQuestionIndex";
import {
  STATIC_SEARCH_DOCS,
  buildNoteDocs,
  searchDocs,
} from "@/lib/searchIndex";

const docsById = new Map(STATIC_SEARCH_DOCS.map((doc) => [doc.id, doc]));

describe("frontend interview search integration", () => {
  it("indexes the frontend hub, question bank and every track page", () => {
    expect(docsById.get("page:/interview/frontend")?.path).toBe("/interview/frontend");
    expect(docsById.get("page:/interview/frontend/questions")?.path).toBe(
      "/interview/frontend/questions",
    );
    for (const track of FRONTEND_TRACKS) {
      const doc = docsById.get(`hub:frontend:${track.id}`);
      expect(doc, `missing track doc ${track.id}`).toBeDefined();
      expect(doc?.path).toBe(track.route);
      expect(doc?.title).toContain(track.title);
    }
  });

  it("indexes every frontend question with its nested detail path", () => {
    for (const entry of getAllFrontendQuestions()) {
      const doc = docsById.get(`q:frontend:${entry.question.id}`);
      expect(doc, `missing doc ${entry.question.id}`).toBeDefined();
      expect(doc?.category).toBe("interviews");
      expect(doc?.title).toBe(entry.question.question);
      expect(doc?.path).toBe(getFrontendQuestionDetailPath(entry.question));
      expect(doc?.haystack).toContain("frontend");
    }
  });

  it("resolves fe:-prefixed saved notes back to their question page", () => {
    const sample = getAllFrontendQuestions()[0];
    const [doc] = buildNoteDocs([
      {
        source: "core-java",
        questionId: `fe:${sample.question.id}`,
        notes: "Revisit the event loop phases before the onsite.",
      },
    ]);
    expect(doc?.category).toBe("notes");
    expect(doc?.title).toBe(sample.question.question);
    expect(doc?.path).toBe(getFrontendQuestionDetailPath(sample.question));
    expect(doc?.subtitle).toContain(sample.topic.title);
    expect(doc?.haystack).toContain("event loop phases");
  });

  it("returns frontend track and question matches from the global search scorer", () => {
    const trackResults = searchDocs("frontend interview");
    expect(trackResults.some((doc) => doc.path === "/interview/frontend")).toBe(true);
    expect(
      trackResults.some(
        (doc) => doc.path === "/interview/frontend/questions" || doc.id.startsWith("q:frontend:"),
      ),
    ).toBe(true);
  });
});
