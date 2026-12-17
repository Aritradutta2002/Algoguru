import { describe, expect, it } from "vitest";
import {
  PLAYGROUND_CATALOG,
  getCatalogEntry,
  listCatalogTopics,
  resolveLocalProblem,
  slugifyTitle,
} from "./catalog";

describe("playground catalog", () => {
  it("builds a non-empty catalog from the existing problem banks", () => {
    expect(PLAYGROUND_CATALOG.length).toBeGreaterThan(300);
  });

  it("marks exactly the contest-bank problems as gradable", () => {
    const gradable = PLAYGROUND_CATALOG.filter((e) => e.gradable);
    expect(gradable.length).toBe(24);
  });

  it("resolves a contest problem with test cases and starter code", () => {
    const problem = resolveLocalProblem("two-sum-indices");
    expect(problem).not.toBeNull();
    expect(problem!.gradable).toBe(true);
    expect(problem!.testCases.length).toBeGreaterThan(0);
    expect(problem!.starterCode.java).toContain("class Solution");
  });

  it("resolves a practice-bank problem with a statement", () => {
    const problem = resolveLocalProblem("two-sum");
    expect(problem).not.toBeNull();
    expect(problem!.source).toBe("practice-bank");
    expect(problem!.gradable).toBe(false);
    expect(problem!.statement.length).toBeGreaterThan(0);
  });

  it("returns null for an unknown slug", () => {
    expect(resolveLocalProblem("not-a-real-problem-slug")).toBeNull();
  });

  it("exposes a deduplicated topic list", () => {
    const topics = listCatalogTopics();
    expect(new Set(topics).size).toBe(topics.length);
    expect(topics).toContain("Array");
  });

  it("slugifies titles consistently", () => {
    expect(slugifyTitle("Two Sum")).toBe("two-sum");
    expect(slugifyTitle("  Best Time to Buy & Sell  ")).toBe("best-time-to-buy-sell");
  });

  it("finds a catalog entry by slug", () => {
    expect(getCatalogEntry("two-sum")?.title).toBe("Two Sum");
  });
});
