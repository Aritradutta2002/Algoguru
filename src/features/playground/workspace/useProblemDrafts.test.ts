import { describe, expect, it, beforeEach } from "vitest";
import {
  clearLocalDraft,
  draftKey,
  loadLocalDraft,
  saveLocalDraft,
} from "./useProblemDrafts";

describe("draft persistence (local)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("round-trips a draft per problem and language", () => {
    saveLocalDraft("arr-hs-3", "java", { code: "class Solution {}", updatedAt: 1 });
    expect(loadLocalDraft("arr-hs-3", "java")?.code).toBe("class Solution {}");
    expect(loadLocalDraft("arr-hs-3", "python")).toBeNull();
    expect(loadLocalDraft("arr-hs-1", "java")).toBeNull();
  });

  it("keeps languages isolated for the same problem", () => {
    saveLocalDraft("p1", "java", { code: "J", updatedAt: 1 });
    saveLocalDraft("p1", "python", { code: "P", updatedAt: 2 });
    expect(loadLocalDraft("p1", "java")?.code).toBe("J");
    expect(loadLocalDraft("p1", "python")?.code).toBe("P");
  });

  it("clears only the requested draft", () => {
    saveLocalDraft("p1", "java", { code: "J", updatedAt: 1 });
    saveLocalDraft("p1", "python", { code: "P", updatedAt: 2 });
    clearLocalDraft("p1", "java");
    expect(loadLocalDraft("p1", "java")).toBeNull();
    expect(loadLocalDraft("p1", "python")?.code).toBe("P");
  });

  it("returns null for corrupt data instead of throwing", () => {
    localStorage.setItem(draftKey("p1", "java"), "{not json");
    expect(loadLocalDraft("p1", "java")).toBeNull();
  });

  it("refuses a draft over the size cap", () => {
    const huge = "x".repeat(300 * 1024);
    expect(saveLocalDraft("p1", "java", { code: huge, updatedAt: 1 })).toBe(false);
    expect(loadLocalDraft("p1", "java")).toBeNull();
  });
});
